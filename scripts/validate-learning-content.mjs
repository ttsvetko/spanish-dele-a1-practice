import { readFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';

const root = process.cwd();
const manifestPath = resolve(root, 'assets/content/manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const allowedLevels = new Set(['A1', 'A2', 'B1', 'B2']);
const allowedTypes = new Set([
  'single-choice', 'multiple-choice', 'short-answer', 'fill-in-the-blanks',
  'matching', 'ordering', 'true-false', 'dropdown', 'categorization'
]);
const fail = (message) => { throw new Error(message); };
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0;
const unique = (values) => new Set(values).size === values.length;
const requireArray = (value, label) => {
  if (!Array.isArray(value) || value.length === 0) fail(label + ' трябва да е непразен масив.');
  return value;
};
const requireIds = (items, label) => {
  const ids = items.map((item, index) => {
    if (!record(item) || !nonEmpty(item.id)) fail(label + '[' + index + '] няма валидно id.');
    return item.id;
  });
  if (!unique(ids)) fail(label + ' съдържа дублирани id.');
  return ids;
};
const readContent = (relativePath, prefix) => {
  if (!relativePath.startsWith(prefix) || relativePath.includes('..') || relativePath.includes('\\')) {
    fail('Невалиден път: ' + relativePath);
  }
  const absolute = resolve(root, relativePath);
  if (relative(absolute, root).startsWith('..' + sep)) fail('Път извън проекта: ' + relativePath);
  return readFileSync(absolute, 'utf8');
};

if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.levels)) fail('Невалиден manifest.');
const levelIds = manifest.levels.map(level => level.id);
if (!unique(levelIds) || levelIds.length !== 4 || !['A1', 'A2', 'B1', 'B2'].every(id => levelIds.includes(id))) {
  fail('Manifest трябва да съдържа точно четирите CEFR нива.');
}

let grammarCount = 0;
let testCount = 0;
let questionCount = 0;
for (const level of manifest.levels) {
  if (!allowedLevels.has(level.id) || !['available', 'planned'].includes(level.status)) fail('Невалидно ниво: ' + level.id);
  for (const [collection, prefix] of [
    ['grammar', 'assets/content/grammar/' + level.id + '/'],
    ['tests', 'assets/content/tests/' + level.id + '/']
  ]) {
    if (!Array.isArray(level[collection])) fail(level.id + '.' + collection + ' трябва да е масив.');
    const entryIds = [];
    for (const entry of level[collection]) {
      if (!record(entry) || !nonEmpty(entry.id) || !nonEmpty(entry.title) || !nonEmpty(entry.path)) fail('Невалиден запис в ' + level.id + '.' + collection);
      entryIds.push(entry.id);
      const markdown = readContent(entry.path, prefix);
      if (collection === 'grammar') {
        if (!/^#\s+.+/m.test(markdown)) fail('Липсва H1 заглавие в ' + entry.path);
        grammarCount++;
        continue;
      }
      const blocks = [...markdown.matchAll(/```json\\s*([\\s\\S]*?)\\s*```/g)];
      if (blocks.length !== 1) fail(entry.path + ' трябва да съдържа точно един JSON блок.');
      let test;
      try { test = JSON.parse(blocks[0][1]); } catch { fail('Невалиден JSON в ' + entry.path); }
      if (!record(test) || test.schemaVersion !== 1 || test.level !== level.id || !nonEmpty(test.id) || !nonEmpty(test.title)) {
        fail('Невалидни метаданни на теста: ' + entry.path);
      }
      const questions = requireArray(test.questions, entry.path + '.questions');
      const qIds = [];
      for (const [index, q] of questions.entries()) {
        const label = entry.path + ' · въпрос ' + (index + 1);
        if (!record(q) || !nonEmpty(q.id) || !nonEmpty(q.prompt) || !nonEmpty(q.feedback) || !Number.isFinite(q.points) || q.points <= 0) fail(label + ' има невалидни основни полета.');
        qIds.push(q.id);
        if (!allowedTypes.has(q.type)) fail(label + ' има неподдържан тип: ' + q.type);
        if (['single-choice', 'dropdown', 'multiple-choice'].includes(q.type)) {
          const options = requireArray(q.options, label + '.options');
          const optionIds = requireIds(options, label + '.options');
          if (options.some(option => !nonEmpty(option.text))) fail(label + ' има празна опция.');
          if (q.type === 'multiple-choice') {
            if (!Array.isArray(q.correctOptionIds) || !q.correctOptionIds.length || !q.correctOptionIds.every(id => optionIds.includes(id)) || !unique(q.correctOptionIds)) fail(label + ' има невалидни correctOptionIds.');
          } else if (!optionIds.includes(q.correctOptionId)) fail(label + ' има невалиден correctOptionId.');
        } else if (q.type === 'short-answer') {
          if (!requireArray(q.acceptedAnswers, label + '.acceptedAnswers').every(nonEmpty)) fail(label + ' има празен приет отговор.');
        } else if (q.type === 'fill-in-the-blanks') {
          if (!nonEmpty(q.text)) fail(label + ' няма text.');
          const blanks = requireArray(q.blanks, label + '.blanks');
          const blankIds = requireIds(blanks, label + '.blanks');
          if (blanks.some(blank => !Array.isArray(blank.acceptedAnswers) || !blank.acceptedAnswers.length || !blank.acceptedAnswers.every(nonEmpty))) fail(label + ' има невалидни отговори в пропуск.');
          const placeholders = [...q.text.matchAll(/\\{\\{([^}]+)\\}\\}/g)].map(match => match[1]);
          if (placeholders.length !== blankIds.length || blankIds.some(id => !placeholders.includes(id))) fail(label + ' placeholders и blanks не съвпадат.');
        } else if (q.type === 'matching') {
          const pairs = requireArray(q.pairs, label + '.pairs');
          requireIds(pairs, label + '.pairs');
          if (pairs.some(pair => !nonEmpty(pair.left) || !nonEmpty(pair.right))) fail(label + ' има невалидна matching двойка.');
        } else if (q.type === 'ordering') {
          const items = requireArray(q.items, label + '.items');
          const itemIds = requireIds(items, label + '.items');
          if (items.some(item => !nonEmpty(item.text)) || !Array.isArray(q.correctOrder) || q.correctOrder.length !== itemIds.length || !unique(q.correctOrder) || !q.correctOrder.every(id => itemIds.includes(id))) fail(label + ' има невалиден ред.');
        } else if (q.type === 'true-false') {
          if (typeof q.correctValue !== 'boolean') fail(label + ' correctValue трябва да е boolean.');
        } else if (q.type === 'categorization') {
          const categories = requireArray(q.categories, label + '.categories');
          const categoryIds = requireIds(categories, label + '.categories');
          if (categories.some(category => !nonEmpty(category.label))) fail(label + ' има празна категория.');
          const items = requireArray(q.items, label + '.items');
          requireIds(items, label + '.items');
          if (items.some(item => !nonEmpty(item.text) || !categoryIds.includes(item.correctCategoryId))) fail(label + ' има невалидно категоризиране.');
        }
      }
      if (!unique(qIds)) fail(entry.path + ' съдържа дублирани ID-та на въпроси.');
      questionCount += questions.length;
      testCount++;
    }
    if (!unique(entryIds)) fail('Дублирани ID-та в ' + level.id + '.' + collection);
  }
}
console.log('Content validation passed: ' + grammarCount + ' grammar files, ' + testCount + ' tests, ' + questionCount + ' questions across ' + manifest.levels.length + ' CEFR levels.');
