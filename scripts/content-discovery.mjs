import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(SCRIPT_DIR, '..');
const LEVEL_ID = /^[A-Z][A-Z0-9-]*$/;
const CONTENT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(file, message) {
  throw new Error(file + ': ' + message);
}

function validateOrder(value, file) {
  if (value === undefined) return undefined;
  if (!Number.isInteger(value) || value < 0) fail(file, '"order" трябва да е цяло неотрицателно число.');
  return value;
}

async function listLevelFiles(root, category) {
  const categoryRoot = join(root, 'assets', 'content', category);
  let entries;
  try { entries = await readdir(categoryRoot, { withFileTypes: true }); }
  catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const result = [];
  for (const entry of entries) {
    if (entry.isSymbolicLink()) fail(relative(root, join(categoryRoot, entry.name)), 'символни връзки не се поддържат.');
    if (!entry.isDirectory()) continue;
    if (!LEVEL_ID.test(entry.name)) fail(relative(root, join(categoryRoot, entry.name)), 'невалиден идентификатор на ниво.');
    const levelDir = join(categoryRoot, entry.name);
    const files = await readdir(levelDir, { withFileTypes: true });
    for (const file of files) {
      const absolute = join(levelDir, file.name);
      if (file.isSymbolicLink()) fail(relative(root, absolute), 'символни връзки не се поддържат.');
      if (!file.isFile() || !file.name.endsWith('.md')) continue;
      if (!/^[a-z0-9][a-z0-9.-]*\.md$/.test(file.name)) fail(relative(root, absolute), 'името на Markdown файла трябва да е URL-safe slug.');
      result.push({ levelId: entry.name, absolute, path: relative(root, absolute).split(sep).join('/') });
    }
  }
  return result;
}


function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderMarkdown(markdown) {
  const inline = value => escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let listOpen = false;
  const flushParagraph = () => { if (paragraph.length) { html.push('<p>' + inline(paragraph.join(' ')) + '</p>'); paragraph = []; } };
  const closeList = () => { if (listOpen) { html.push('</ul>'); listOpen = false; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { flushParagraph(); closeList(); continue; }
    if (/^\|.*\|$/.test(line)) {
      flushParagraph(); closeList();
      const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        const cells = lines[i].trim().slice(1, -1).split('|').map(cell => cell.trim());
        if (!cells.every(cell => /^:?-{3,}:?$/.test(cell))) rows.push(cells);
        i++;
      }
      i--;
      if (rows.length) html.push('<div class="markdown-table-wrap"><table><thead><tr>' + rows[0].map(cell => '<th>' + inline(cell) + '</th>').join('') + '</tr></thead><tbody>' + rows.slice(1).map(row => '<tr>' + row.map(cell => '<td>' + inline(cell) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) { flushParagraph(); closeList(); const level = heading[1].length; html.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>'); continue; }
    if (/^-\s+/.test(line)) { flushParagraph(); if (!listOpen) { html.push('<ul>'); listOpen = true; } html.push('<li>' + inline(line.replace(/^-\s+/, '')) + '</li>'); continue; }
    closeList(); paragraph.push(line);
  }
  flushParagraph(); closeList();
  return html.join('');
}

function parseGrammar(markdown, file) {
  const match = markdown.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\r?\n|$)/);
  if (!match) fail(file, 'липсва JSON front matter блок.');
  let meta;
  try { meta = JSON.parse(match[1]); }
  catch { fail(file, 'JSON front matter е невалиден.'); }
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) fail(file, 'front matter трябва да е JSON обект.');
  if (typeof meta.id !== 'string' || !CONTENT_ID.test(meta.id)) fail(file, 'липсва валидно id.');
  if (typeof meta.title !== 'string' || !meta.title.trim()) fail(file, 'липсва title.');
  if (typeof meta.unitId !== 'string' || !CONTENT_ID.test(meta.unitId)) fail(file, 'липсва валидно unitId.');
  const order = validateOrder(meta.order, file);
  if (!/^#\s+.+/m.test(markdown.slice(match[0].length))) fail(file, 'липсва H1 заглавие в Markdown тялото.');
  const body = markdown.slice(match[0].length).trim();
  return { id: meta.id, title: meta.title.trim(), unitId: meta.unitId, ...(order === undefined ? {} : { order }), ...(meta.description ? { description: meta.description } : {}), html: renderMarkdown(body), path: file };
}

function parseTest(markdown, levelId, file) {
  const blocks = [...markdown.matchAll(/```json\s*([\s\S]*?)\s*```/g)];
  if (blocks.length !== 1) fail(file, 'трябва да съдържа точно един fenced JSON блок.');
  let test;
  try { test = JSON.parse(blocks[0][1]); }
  catch { fail(file, 'JSON блокът е невалиден.'); }
  if (!test || typeof test !== 'object' || Array.isArray(test)) fail(file, 'JSON блокът трябва да е обект.');
  if (test.schemaVersion !== 1) fail(file, 'неподдържана schemaVersion.');
  if (test.level !== levelId) fail(file, 'test.level трябва да съвпада с директорията ' + levelId + '.');
  if (typeof test.id !== 'string' || !CONTENT_ID.test(test.id)) fail(file, 'липсва валидно id.');
  if (typeof test.title !== 'string' || !test.title.trim()) fail(file, 'липсва title.');
  if (!Array.isArray(test.questions) || test.questions.length === 0) fail(file, 'questions трябва да е непразен масив.');
  if (test.unitId !== undefined && (typeof test.unitId !== 'string' || !CONTENT_ID.test(test.unitId))) fail(file, 'unitId е невалиден.');
  const order = validateOrder(test.order, file);
  return { id: test.id, title: test.title.trim(), ...(test.description ? { description: test.description } : {}), ...(test.unitId ? { unitId: test.unitId } : {}), ...(order === undefined ? {} : { order }), content: test, path: file };
}

function sortEntries(entries) {
  return entries.sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id) || a.path.localeCompare(b.path));
}

export async function discoverContent(projectRoot = DEFAULT_ROOT) {
  const root = resolve(projectRoot);
  const [grammarFiles, testFiles] = await Promise.all([listLevelFiles(root, 'lessons'), listLevelFiles(root, 'tests')]);
  const levelIds = [...new Set([...grammarFiles, ...testFiles].map(file => file.levelId))].sort();
  const globalIds = new Map();
  const levels = [];

  for (const levelId of levelIds) {
    const grammar = [];
    const tests = [];
    for (const entry of grammarFiles.filter(item => item.levelId === levelId)) {
      const markdown = await readFile(entry.absolute, 'utf8');
      const parsed = parseGrammar(markdown, entry.path);
      if (globalIds.has(parsed.id)) fail(entry.path, 'дублирано content id: ' + parsed.id + ' (в ' + globalIds.get(parsed.id) + ').');
      globalIds.set(parsed.id, entry.path);
      grammar.push(parsed);
    }
    for (const entry of testFiles.filter(item => item.levelId === levelId)) {
      const markdown = await readFile(entry.absolute, 'utf8');
      const parsed = parseTest(markdown, levelId, entry.path);
      if (globalIds.has(parsed.id)) fail(entry.path, 'дублирано content id: ' + parsed.id + ' (в ' + globalIds.get(parsed.id) + ').');
      globalIds.set(parsed.id, entry.path);
      tests.push(parsed);
    }
    sortEntries(grammar);
    sortEntries(tests);
    const unitMap = new Map();
    for (const item of grammar) {
      if (!unitMap.has(item.unitId)) unitMap.set(item.unitId, { id: item.unitId, title: item.unitId.replace(/-/g, ' '), order: item.order ?? Number.MAX_SAFE_INTEGER });
      else unitMap.get(item.unitId).order = Math.min(unitMap.get(item.unitId).order, item.order ?? Number.MAX_SAFE_INTEGER);
    }
    for (const item of tests) {
      if (item.unitId && !unitMap.has(item.unitId)) fail(item.path, 'unitId "' + item.unitId + '" няма граматичен материал в ниво ' + levelId + '.');
    }
    const units = [...unitMap.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)).map(({ order, ...unit }) => unit);
    let levelMeta = {};
    const levelMetaPath = join(root, 'assets', 'content', 'levels', levelId + '.json');
    try {
      levelMeta = JSON.parse(await readFile(levelMetaPath, 'utf8'));
      if (!levelMeta || typeof levelMeta !== 'object' || Array.isArray(levelMeta)) fail(relative(root, levelMetaPath), 'level metadata трябва да е JSON обект.');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    levels.push({
      id: levelId,
      title: typeof levelMeta.title === 'string' && levelMeta.title.trim() ? levelMeta.title.trim() : levelId,
      subtitle: typeof levelMeta.subtitle === 'string' ? levelMeta.subtitle : '',
      ...(Number.isInteger(levelMeta.order) ? { order: levelMeta.order } : {}),
      status: 'available',
      units,
      grammar,
      tests
    });
  }

  levels.sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id));
  return { schemaVersion: 1, levels: levels.map(({ order, ...level }) => level) };
}

export async function generateContentCatalog(projectRoot = DEFAULT_ROOT) {
  const root = resolve(projectRoot);
  const catalog = await discoverContent(root);
  const output = join(root, 'assets', 'content', 'catalog.generated.json');
  const moduleOutput = join(root, 'src', 'app', 'generated-learning-content.ts');
  await mkdir(dirname(output), { recursive: true });
  await mkdir(dirname(moduleOutput), { recursive: true });
  await writeFile(output, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  const moduleSource = "import type { LearningContentCatalog } from './learning-content.models';\\n\\n" +
    'export const GENERATED_LEARNING_CONTENT_CATALOG = ' + JSON.stringify(catalog) + ' as unknown as LearningContentCatalog;\\n';
  await writeFile(moduleOutput, moduleSource, 'utf8');
  return { output, moduleOutput, catalog };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { output, moduleOutput, catalog } = await generateContentCatalog();
  console.log('Generated ' + relative(DEFAULT_ROOT, output) + ' and ' + relative(DEFAULT_ROOT, moduleOutput) + ' with ' + catalog.levels.length + ' discovered level(s).');
}
