import test from 'node:test';
import assert from 'node:assert/strict';
import { readProgress, writeProgress } from '../../src/app/progress-storage.mjs';

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
    values
  };
}

test('reads the original A1 localStorage keys and the learning-test history', () => {
  const storage = createStorage({
    a1done: '[0,2]',
    a1words: '["hola","gracias"]',
    a1quiz: '[{"score":8}]',
    learningTestResults: '[{"testId":"a1-demo","percentage":90}]'
  });
  assert.deepEqual(readProgress(storage), {
    completed: [0, 2],
    learned: ['hola', 'gracias'],
    quizResults: [{ score: 8 }],
    learningTestResults: [{ testId: 'a1-demo', percentage: 90 }],
    completedUnits: []
  });
});

test('falls back to empty arrays for missing, malformed or non-array stored values', () => {
  const storage = createStorage({ a1done: '{broken', a1quiz: 'null', a1words: '{"unexpected":true}' });
  assert.deepEqual(readProgress(storage), {
    completed: [],
    learned: [],
    quizResults: [],
    learningTestResults: [],
    completedUnits: []
  });
});

test('writes progress to the legacy A1 keys without renaming them', () => {
  const storage = createStorage();
  const progress = {
    completed: [1, 3],
    learned: ['ser'],
    quizResults: [{ id: 'legacy-1', score: 5 }],
    learningTestResults: [{ id: 'new-1', percentage: 100 }],
    completedUnits: ['unidad-1', 'unidad-3']
  };
  writeProgress(storage, progress);
  assert.deepEqual([...storage.values.keys()].sort(), [
    'a1done', 'a1quiz', 'a1words', 'completedUnits', 'learningTestResults'
  ]);
  assert.equal(storage.getItem('a1done'), '[1,3]');
  assert.equal(storage.getItem('a1words'), '["ser"]');
  assert.equal(storage.getItem('a1quiz'), '[{"id":"legacy-1","score":5}]');
  assert.equal(storage.getItem('learningTestResults'), '[{"id":"new-1","percentage":100}]');
  assert.equal(storage.getItem('completedUnits'), '["unidad-1","unidad-3"]');
});


test('persists a reset by clearing every legacy and new progress key', () => {
  const storage = createStorage({
    a1done: '[0,1,2]',
    a1words: '["hola","ser"]',
    a1quiz: '[{"score":7}]',
    learningTestResults: '[{"percentage":80}]'
  });
  writeProgress(storage, {
    completed: [],
    learned: [],
    quizResults: [],
    learningTestResults: [],
    completedUnits: []
  });
  assert.equal(storage.getItem('completedUnits'), '[]');
  assert.equal(storage.getItem('a1done'), '[]');
  assert.equal(storage.getItem('a1words'), '[]');
  assert.equal(storage.getItem('a1quiz'), '[]');
  assert.equal(storage.getItem('learningTestResults'), '[]');
});
