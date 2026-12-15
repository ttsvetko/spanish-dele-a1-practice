import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const supportedTypes = [
  'single-choice',
  'multiple-choice',
  'short-answer',
  'fill-in-the-blanks',
  'matching',
  'ordering',
  'true-false',
  'dropdown',
  'categorization'
];

async function loadDemoTest() {
  const markdown = await readFile(new URL('assets/content/tests/A1/question-types-demo.md', root), 'utf8');
  const opening = markdown.indexOf('```json');
  assert.notEqual(opening, -1, 'demo must contain a JSON code block');
  const contentStart = opening + '```json'.length;
  const closing = markdown.indexOf('```', contentStart);
  assert.notEqual(closing, -1, 'demo JSON block must be closed');
  return JSON.parse(markdown.slice(contentStart, closing).trim());
}

test('A1 demo content includes all nine supported exercise types', async () => {
  const demo = await loadDemoTest();
  const actualTypes = new Set(demo.questions.map(question => question.type));
  assert.deepEqual([...actualTypes].sort(), [...supportedTypes].sort());
});

test('learning test player has a grading branch for every supported exercise type', async () => {
  const source = await readFile(new URL('src/app/learning-test-player.component.ts', root), 'utf8');
  for (const type of supportedTypes) {
    assert.ok(source.includes(`case '${type}'`), 'missing grading branch for ' + type);
  }
});

test('A1 demo questions have unique IDs and positive point values', async () => {
  const demo = await loadDemoTest();
  const ids = demo.questions.map(question => question.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(demo.questions.every(question => Number.isFinite(question.points) && question.points > 0));
});

test('retry restores the scrambled starting order for ordering questions', async () => {
  const component = await readFile(new URL('src/app/learning-test-player.component.ts', root), 'utf8');
  assert.match(component, /private initializeAnswers\(\): void[\s\S]*?question\.items\.map\(item => item\.id\)\.reverse\(\)/);
  assert.match(component, /restart\(\): void \{\s*this\.initializeAnswers\(\);/);
});

test('learning test template renders a UI branch for every supported exercise type', async () => {
  const template = await readFile(new URL('src/app/learning-test-player.component.html', root), 'utf8');
  for (const type of supportedTypes) {
    assert.ok(template.includes(`@case ('${type}')`), 'missing UI branch for ' + type);
  }
});
