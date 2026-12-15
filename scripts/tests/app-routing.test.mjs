import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBasePath, parseAppLocation, buildAppLocation, migrateLegacyHash, parseLegacyUnitIndex } from '../../src/app/app-routing.ts';
import { readFile } from 'node:fs/promises';

test('normalizes GitHub Pages base paths', () => {
  assert.equal(normalizeBasePath('/spanish-dele-a1-practice/'), '/spanish-dele-a1-practice/');
  assert.equal(normalizeBasePath('/spanish-dele-a1-practice'), '/spanish-dele-a1-practice/');
  assert.equal(normalizeBasePath('/'), '/');
});

test('parses path-based routes without hash fragments', () => {
  const parsed = parseAppLocation(
    '/spanish-dele-a1-practice/unit/3',
    '',
    '/spanish-dele-a1-practice/'
  );
  assert.deepEqual(parsed.segments, ['unit', '3']);
  assert.equal(parsed.query.get('q'), null);
});

test('parses encoded word IDs and dictionary query parameters', () => {
  const parsed = parseAppLocation(
    '/spanish-dele-a1-practice/word/estar%3Averb',
    '?q=estar',
    '/spanish-dele-a1-practice/'
  );
  assert.deepEqual(parsed.segments, ['word', 'estar:verb']);
  assert.equal(parsed.query.get('q'), 'estar');
});

test('builds clean URLs for nested routes and query strings', () => {
  assert.equal(
    buildAppLocation('/spanish-dele-a1-practice/', 'unit/2'),
    '/spanish-dele-a1-practice/unit/2'
  );
  assert.equal(
    buildAppLocation('/spanish-dele-a1-practice/', 'dictionary', '?q=hola%20mundo'),
    '/spanish-dele-a1-practice/dictionary?q=hola%20mundo'
  );
  assert.equal(
    buildAppLocation('/spanish-dele-a1-practice/', 'word/estar:verb'),
    '/spanish-dele-a1-practice/word/estar%3Averb'
  );
  assert.equal(
    buildAppLocation('/', 'progress'),
    '/progress'
  );
});

test('migrates legacy hash routes and preserves query parameters', () => {
  assert.equal(
    migrateLegacyHash('#/unit/3', '', '/spanish-dele-a1-practice/'),
    '/spanish-dele-a1-practice/unit/3'
  );
  assert.equal(
    migrateLegacyHash('#/dictionary?q=hola', '', '/spanish-dele-a1-practice/'),
    '/spanish-dele-a1-practice/dictionary?q=hola'
  );
  assert.equal(
    migrateLegacyHash('#/dictionary?q=from-hash', '?q=from-search', '/spanish-dele-a1-practice/'),
    '/spanish-dele-a1-practice/dictionary?q=from-search'
  );
  assert.equal(migrateLegacyHash('#section', '', '/'), null);
});

test('GitHub Pages build publishes the deep-link fallback at the site root', async () => {
  const config = JSON.parse(await readFile(new URL('../../angular.json', import.meta.url), 'utf8'));
  const assets = config.projects['spanish-a1'].architect.build.options.assets;
  assert.ok(assets.some(asset => asset.input === 'src' && asset.glob === '404.html' && asset.output === '/'));
  const fallback = await readFile(new URL('../../src/404.html', import.meta.url), 'utf8');
  assert.match(fallback, /sessionStorage\.setItem\('__spanish_spa_path'/);
  assert.match(fallback, /location\.replace\(base\)/);
});

test('parses grammar and catalogue test deep links with stable IDs', () => {
  const grammar = parseAppLocation(
    '/spanish-dele-a1-practice/grammar/a1-ser-identidad',
    '',
    '/spanish-dele-a1-practice/'
  );
  const learningTest = parseAppLocation(
    '/spanish-dele-a1-practice/learning-test/a1-general-easy',
    '',
    '/spanish-dele-a1-practice/'
  );
  assert.deepEqual(grammar.segments, ['grammar', 'a1-ser-identidad']);
  assert.deepEqual(learningTest.segments, ['learning-test', 'a1-general-easy']);
  assert.equal(
    buildAppLocation('/spanish-dele-a1-practice/', 'grammar/a1-ser-identidad'),
    '/spanish-dele-a1-practice/grammar/a1-ser-identidad'
  );
  assert.equal(
    buildAppLocation('/spanish-dele-a1-practice/', 'learning-test/a1-general-easy'),
    '/spanish-dele-a1-practice/learning-test/a1-general-easy'
  );
});

test('app resolves catalogue deep links and clears stale grammar selection', async () => {
  const source = await readFile(new URL('../../src/app/app.component.ts', import.meta.url), 'utf8');
  assert.match(source, /p\[0\]==='grammar'[\s\S]*?item\.topic\.id===p\[1\]/);
  assert.match(source, /p\[0\]==='learning-test'[\s\S]*?item\.test\.id===p\[1\]/);
  assert.match(source, /if\(p\[0\]!=='grammar'\)this\.activeGrammarTopicId=null/);
  assert.match(source, /route\('learning-test\/'\+test\.id\)/);
});

test('primary sidebar routes practice through the dynamic catalogue', async () => {
  const template = await readFile(new URL('../../src/app/app.component.html', import.meta.url), 'utf8');
  const sidebar = template.split('<mat-sidenav-content>')[0];
  assert.ok(sidebar.includes('Каталог'));
  assert.ok(!sidebar.includes('Всички нива'));
  assert.ok(!template.includes('library-columns'));
  assert.ok(sidebar.includes('@for(level of catalogLevels;track level.id)'));
  assert.ok(sidebar.includes('Уроци'));
  assert.ok(sidebar.includes('Тестове'));
  assert.ok(sidebar.includes("open('levels')"));
  assert.ok(!sidebar.includes("open('quiz')"));
  assert.ok(!sidebar.includes("open('new-test')"));
});

test('progress summary uses level-scoped unit counts instead of fixed legacy A1 totals', async () => {
  const source = await readFile(new URL('../../src/app/app.component.ts', import.meta.url), 'utf8');
  const template = await readFile(new URL('../../src/app/app.component.html', import.meta.url), 'utf8');
  assert.match(source, /get progressUnitTotal\(\)[\s\S]*?this\.selectedLevel\|\|'A1'[\s\S]*?this\.learningUnitStats\.length/);
  assert.match(source, /get progressUnitCompleted\(\)[\s\S]*?this\.learningUnitStats\.filter\(unit=>unit\.reviewed\)\.length/);
  const progress = template.slice(template.indexOf("@if(view==='progress')"));
  assert.ok(progress.includes('{{progressUnitCompleted}} / {{progressUnitTotal}}'));
  assert.ok(progress.includes('РЕЧНИК · ОБЩО'));
});

test('validates legacy A1 unit deep-link indexes', () => {
  assert.equal(parseLegacyUnitIndex('0', 9), 0);
  assert.equal(parseLegacyUnitIndex('8', 9), 8);
  assert.equal(parseLegacyUnitIndex('9', 9), null);
  assert.equal(parseLegacyUnitIndex('-1', 9), null);
  assert.equal(parseLegacyUnitIndex('1.5', 9), null);
  assert.equal(parseLegacyUnitIndex('unit-1', 9), null);
  assert.equal(parseLegacyUnitIndex('', 9), null);
});
