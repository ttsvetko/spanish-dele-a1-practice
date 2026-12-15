import { Injectable } from '@angular/core';
import { GrammarDocument, LearningContentCatalog, LearningTest } from './learning-content.models';

const TESTS_ROOT = 'assets/content/tests/';
const GRAMMAR_ROOT = 'assets/content/grammar/';
const QUESTION_TYPES = new Set(['single-choice', 'multiple-choice', 'short-answer', 'fill-in-the-blanks', 'matching', 'ordering', 'true-false', 'dropdown', 'categorization']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Невалидно поле "' + field + '" в тестовия файл.');
  return value;
}

function validateTest(value: unknown): LearningTest {
  if (!isRecord(value)) throw new Error('Данните на теста трябва да са JSON обект.');
  if (value['schemaVersion'] !== 1) throw new Error('Неподдържана версия на схемата на теста.');
  const level = requireString(value['level'], 'level');
  if (!['A1', 'A2', 'B1', 'B2'].includes(level)) throw new Error('Непознато CEFR ниво: ' + level);
  requireString(value['id'], 'id');
  requireString(value['title'], 'title');
  const questions = value['questions'];
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Тестът трябва да съдържа поне един въпрос.');
  const ids = new Set<string>();
  for (const [index, raw] of questions.entries()) {
    if (!isRecord(raw)) throw new Error('Въпрос ' + (index + 1) + ' не е обект.');
    const id = requireString(raw['id'], 'questions[' + index + '].id');
    if (ids.has(id)) throw new Error('Дублиран ID на въпрос: ' + id);
    ids.add(id);
    const type = requireString(raw['type'], 'questions[' + index + '].type');
    if (!QUESTION_TYPES.has(type)) throw new Error('Неподдържан тип въпрос: ' + type);
    requireString(raw['prompt'], 'questions[' + index + '].prompt');
    requireString(raw['feedback'], 'questions[' + index + '].feedback');
    if (typeof raw['points'] !== 'number' || !Number.isFinite(raw['points']) || raw['points'] <= 0) {
      throw new Error('Въпросът "' + id + '" трябва да има points > 0.');
    }
    const requireArray = (field: string): unknown[] => {
      const result = raw[field];
      if (!Array.isArray(result) || result.length === 0) throw new Error('Въпросът "' + id + '" изисква непразно поле ' + field + '.');
      return result;
    };
    const requireUniqueIds = (items: unknown[], field: string): string[] => {
      const ids = items.map((item, itemIndex) => {
        if (!isRecord(item)) throw new Error('Невалиден елемент в ' + field + ' на въпрос ' + id + '.');
        return requireString(item['id'], field + '[' + itemIndex + '].id');
      });
      if (new Set(ids).size !== ids.length) throw new Error('Дублирани ID-та в ' + field + ' на въпрос ' + id + '.');
      return ids;
    };
    if (type === 'single-choice' || type === 'dropdown' || type === 'multiple-choice') {
      const options = requireArray('options');
      const optionIds = requireUniqueIds(options, 'options');
      for (const [optionIndex, option] of options.entries()) {
        if (!isRecord(option)) throw new Error('Невалидна опция във въпрос ' + id + '.');
        requireString(option['text'], 'options[' + optionIndex + '].text');
      }
      if (type === 'multiple-choice') {
        const correct = raw['correctOptionIds'];
        if (!Array.isArray(correct) || correct.length === 0 || !correct.every(item => typeof item === 'string' && optionIds.includes(item))) {
          throw new Error('Невалидно correctOptionIds във въпрос ' + id + '.');
        }
      } else if (typeof raw['correctOptionId'] !== 'string' || !optionIds.includes(raw['correctOptionId'])) {
        throw new Error('Невалидно correctOptionId във въпрос ' + id + '.');
      }
    } else if (type === 'short-answer') {
      const accepted = requireArray('acceptedAnswers');
      if (!accepted.every(item => typeof item === 'string' && item.trim())) throw new Error('Невалидни acceptedAnswers във въпрос ' + id + '.');
    } else if (type === 'fill-in-the-blanks') {
      requireString(raw['text'], 'text');
      const blanks = requireArray('blanks');
      const blankIds = requireUniqueIds(blanks, 'blanks');
      for (const blank of blanks) {
        if (!isRecord(blank) || !Array.isArray(blank['acceptedAnswers']) || !blank['acceptedAnswers'].length || !blank['acceptedAnswers'].every(item => typeof item === 'string' && item.trim())) {
          throw new Error('Невалидни допустими отговори в пропуск на въпрос ' + id + '.');
        }
      }
      const placeholders = [...String(raw['text']).matchAll(/\{\{([^}]+)\}\}/g)].map(match => match[1]);
      if (placeholders.length !== blankIds.length || blankIds.some(blankId => !placeholders.includes(blankId))) {
        throw new Error('Пропуските в текста и blanks не съвпадат във въпрос ' + id + '.');
      }
    } else if (type === 'matching') {
      const pairs = requireArray('pairs');
      requireUniqueIds(pairs, 'pairs');
      for (const pair of pairs) {
        if (!isRecord(pair)) throw new Error('Невалидна двойка във въпрос ' + id + '.');
        requireString(pair['left'], 'pairs.left');
        requireString(pair['right'], 'pairs.right');
      }
    } else if (type === 'ordering') {
      const items = requireArray('items');
      const itemIds = requireUniqueIds(items, 'items');
      const order = raw['correctOrder'];
      if (!Array.isArray(order) || order.length !== itemIds.length || !order.every(item => typeof item === 'string' && itemIds.includes(item)) || new Set(order).size !== itemIds.length) {
        throw new Error('correctOrder трябва да съдържа всички ID-та точно веднъж във въпрос ' + id + '.');
      }
      for (const item of items) {
        if (!isRecord(item)) throw new Error('Невалиден елемент във въпрос ' + id + '.');
        requireString(item['text'], 'items.text');
      }
    } else if (type === 'true-false') {
      if (typeof raw['correctValue'] !== 'boolean') throw new Error('correctValue трябва да е boolean във въпрос ' + id + '.');
    } else if (type === 'categorization') {
      const categories = requireArray('categories');
      const categoryIds = requireUniqueIds(categories, 'categories');
      for (const category of categories) {
        if (!isRecord(category)) throw new Error('Невалидна категория във въпрос ' + id + '.');
        requireString(category['label'], 'categories.label');
      }
      const items = requireArray('items');
      requireUniqueIds(items, 'items');
      for (const item of items) {
        if (!isRecord(item) || typeof item['correctCategoryId'] !== 'string' || !categoryIds.includes(item['correctCategoryId'])) {
          throw new Error('Невалидна категория за елемент във въпрос ' + id + '.');
        }
        requireString(item['text'], 'items.text');
      }
    }
  }
  return value as unknown as LearningTest;
}

@Injectable({ providedIn: 'root' })
export class LearningContentService {
  async loadCatalog(): Promise<LearningContentCatalog> {
    const response = await fetch(new URL('assets/content/catalog.generated.json', document.baseURI));
    if (!response.ok) throw new Error('Генерираният учебен каталог не можа да бъде зареден (' + response.status + ').');
    const raw: unknown = await response.json();
    if (!isRecord(raw) || raw['schemaVersion'] !== 1 || !Array.isArray(raw['levels'])) {
      throw new Error('Генерираният учебен каталог е с невалидна структура.');
    }
    const levelIds = new Set<string>();
    const contentIds = new Set<string>();
    for (const [index, item] of raw['levels'].entries()) {
      if (!isRecord(item)) throw new Error('Невалидно ниво в генерирания каталог.');
      const id = requireString(item['id'], 'levels[' + index + '].id');
      if (!/^[A-Z][A-Z0-9-]*$/.test(id) || levelIds.has(id)) throw new Error('Невалидно или дублирано ниво: ' + id);
      levelIds.add(id);
      if (item['status'] !== 'available') throw new Error('Невалиден статус за ниво ' + id + '.');
      if (!Array.isArray(item['units']) || !Array.isArray(item['grammar']) || !Array.isArray(item['tests'])) {
        throw new Error('Липсва списък с единици, граматика или тестове за ' + id + '.');
      }
      const unitIds = new Set<string>();
      for (const unit of item['units']) {
        if (!isRecord(unit)) throw new Error('Невалидна единица в ниво ' + id + '.');
        const unitId = requireString(unit['id'], 'units.id');
        requireString(unit['title'], 'units.title');
        if (unitIds.has(unitId)) throw new Error('Дублирана единица: ' + unitId);
        unitIds.add(unitId);
      }
      for (const collection of ['grammar', 'tests']) {
        for (const entry of item[collection] as unknown[]) {
          if (!isRecord(entry)) throw new Error('Невалиден запис в ' + collection + '.');
          const entryId = requireString(entry['id'], collection + '.id');
          if (contentIds.has(entryId)) throw new Error('Дублирано ID на учебно съдържание: ' + entryId);
          contentIds.add(entryId);
          requireString(entry['title'], collection + '.title');
          const path = requireString(entry['path'], collection + '.path');
          const root = collection === 'grammar' ? GRAMMAR_ROOT : TESTS_ROOT;
          if (!path.startsWith(root + id + '/') || !/^[A-Za-z0-9._/-]+$/.test(path) || path.includes('..') || !path.endsWith('.md')) {
            throw new Error('Невалиден път в каталога: ' + path);
          }
          if (entry['unitId'] !== undefined && (typeof entry['unitId'] !== 'string' || !unitIds.has(entry['unitId']))) {
            throw new Error('Невалиден unitId в ' + path + '.');
          }
        }
      }
    }
    return raw as unknown as LearningContentCatalog;
  }

  async loadGrammar(path: string): Promise<GrammarDocument> {
    if (!path.startsWith('assets/content/grammar/') || !/^assets\/content\/grammar\/(A1|A2|B1|B2)\/[a-zA-Z0-9._-]+\.md$/.test(path) || path.includes('..')) {
      throw new Error('Невалиден път към граматичен материал.');
    }
    const response = await fetch(new URL(path, document.baseURI));
    if (!response.ok) throw new Error('Граматичният материал не можа да бъде зареден (' + response.status + ').');
    const markdown = await response.text();
    const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || 'Граматика';
    return { title, markdown };
  }

  /** Loads a Markdown test containing exactly one fenced JSON block. */
  async loadTest(path: string): Promise<LearningTest> {
    if (!path.startsWith(TESTS_ROOT) || !/^assets\\/content\\/tests\\/[A-Z][A-Z0-9-]*\\/[a-z0-9][a-z0-9.-]*\\.md$/.test(path) || path.includes('..')) {
      throw new Error('Невалиден път към тестово съдържание.');
    }
    const response = await fetch(new URL(path, document.baseURI));
    if (!response.ok) throw new Error('Тестът не можа да бъде зареден (' + response.status + ').');
    const markdown = await response.text();
    const blocks = [...markdown.matchAll(/```json\s*([\s\S]*?)\s*```/g)];
    if (blocks.length !== 1) throw new Error('Тестовият Markdown файл трябва да съдържа точно един JSON блок.');
    let parsed: unknown;
    try { parsed = JSON.parse(blocks[0][1]); }
    catch { throw new Error('JSON блокът в тестовия файл е невалиден.'); }
    return validateTest(parsed);
  }
}