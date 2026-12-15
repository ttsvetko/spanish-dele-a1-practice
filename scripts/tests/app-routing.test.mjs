import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBasePath, parseAppLocation, buildAppLocation, migrateLegacyHash } from '../../src/app/app-routing.mjs';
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
