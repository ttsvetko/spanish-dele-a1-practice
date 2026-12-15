import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBasePath, parseAppLocation, buildAppLocation } from '../../src/app/app-routing.mjs';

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
