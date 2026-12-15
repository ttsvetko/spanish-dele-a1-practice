import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { discoverContent, generateContentCatalog } from '../content-discovery.mjs';

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'spanish-content-'));
  await mkdir(join(root, 'assets/content/lessons/C1'), { recursive: true });
  await mkdir(join(root, 'assets/content/tests/C1'), { recursive: true });
  await writeFile(join(root, 'assets/content/lessons/C1/first-lesson.md'), [
    '---',
    JSON.stringify({ id: 'c1-first-lesson', title: 'First lesson', unitId: 'unidad-1', order: 10 }, null, 2),
    '---',
    '',
    '# First lesson',
    '',
    'Lesson body.'
  ].join('\n'));
  await writeFile(join(root, 'assets/content/tests/C1/first-test.md'), [
    '# First test',
    '',
    '```json',
    JSON.stringify({ schemaVersion: 1, id: 'c1-first-test', level: 'C1', unitId: 'unidad-1', title: 'First test', order: 10, questions: [{ id: 'q1' }] }, null, 2),
    '```'
  ].join('\n'));
  return root;
}

test('discovers a new level, grammar file and test without a manifest', async () => {
  const root = await fixture();
  try {
    const catalog = await discoverContent(root);
    assert.deepEqual(catalog.levels.map(level => level.id), ['C1']);
    assert.equal(catalog.levels[0].grammar[0].id, 'c1-first-lesson');
    assert.ok(catalog.levels[0].grammar[0].html.includes('<h1>First lesson</h1>'));
    assert.ok(catalog.levels[0].grammar[0].html.includes('<p>Lesson body.</p>'));
    assert.doesNotMatch(catalog.levels[0].grammar[0].html, /c1-first-lesson|unitId/);
    assert.equal(catalog.levels[0].tests[0].id, 'c1-first-test');
    assert.equal(catalog.levels[0].tests[0].content.questions[0].id, 'q1');
    assert.equal(catalog.levels[0].units[0].id, 'unidad-1');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('ignores empty level directories', async () => {
  const root = await mkdtemp(join(tmpdir(), 'spanish-content-empty-'));
  try {
    await mkdir(join(root, 'assets/content/lessons/A2'), { recursive: true });
    const catalog = await discoverContent(root);
    assert.deepEqual(catalog.levels, []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('rejects duplicate IDs across discovered content', async () => {
  const root = await fixture();
  try {
    await writeFile(join(root, 'assets/content/lessons/C1/second-lesson.md'), [
      '---',
      JSON.stringify({ id: 'c1-first-lesson', title: 'Duplicate', unitId: 'unidad-2' }),
      '---',
      '# Duplicate'
    ].join('\n'));
    await assert.rejects(() => discoverContent(root), /дублирано content id/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('rejects a test whose level does not match its directory', async () => {
  const root = await fixture();
  try {
    const path = join(root, 'assets/content/tests/C1/first-test.md');
    const text = (await import('node:fs/promises')).readFile;
    const source = await text(path, 'utf8');
    await writeFile(path, source.replace('"level": "C1"', '"level": "A1"'));
    await assert.rejects(() => discoverContent(root), /test.level трябва да съвпада/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('generates both the JSON asset and the TypeScript module for bundling', async () => {
  const root = await fixture();
  try {
    const { output, moduleOutput, catalog } = await generateContentCatalog(root);
    const json = JSON.parse(await readFile(output, 'utf8'));
    const moduleSource = await readFile(moduleOutput, 'utf8');
    assert.deepEqual(json, catalog);
    assert.match(moduleSource, /GENERATED_LEARNING_CONTENT_CATALOG/);
    assert.match(moduleSource, /c1-first-lesson/);
    assert.match(moduleSource, /c1-first-test/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
