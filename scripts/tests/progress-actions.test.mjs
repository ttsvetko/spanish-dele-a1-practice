import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleCompletedUnit,
  addLearnedWord,
  prependQuizResult,
  prependLearningTestResult,
  emptyProgress,
  migrateLegacyUnitProgress
} from '../../src/app/progress-actions.mjs';

test('marks an A1 unit complete and toggles it back off', () => {
  assert.deepEqual(toggleCompletedUnit([0, 2], 1), [0, 2, 1]);
  assert.deepEqual(toggleCompletedUnit([0, 1, 2], 1), [0, 2]);
});


test('migrates legacy A1 numeric completion indexes to stable unit IDs', () => {
  const units = [
    { id: 'unidad-0', title: 'Introducción' },
    { id: 'unidad-1', title: 'Unidad 1' },
    { id: 'unidad-2', title: 'Unidad 2' }
  ];
  assert.deepEqual(migrateLegacyUnitProgress([0, 2, 99], units), ['unidad-0', 'unidad-2']);
  assert.deepEqual(migrateLegacyUnitProgress([], units), []);
});

test('adds a learned word once and ignores an empty word', () => {
  const learned = ['hola'];
  assert.deepEqual(addLearnedWord(learned, 'gracias'), ['hola', 'gracias']);
  assert.deepEqual(addLearnedWord(learned, 'hola'), learned);
  assert.deepEqual(addLearnedWord(learned, ''), learned);
  assert.deepEqual(learned, ['hola'], 'the original progress array is not mutated');
});

test('keeps quiz results newest-first without dropping older history', () => {
  const old = [{ id: 'old' }];
  const latest = { id: 'latest' };
  assert.deepEqual(prependQuizResult(old, latest), [latest, ...old]);
  assert.deepEqual(old, [{ id: 'old' }]);
});

test('prepends learning-test results and enforces the 100-result limit', () => {
  const history = Array.from({ length: 100 }, (_, index) => ({ id: String(index) }));
  const updated = prependLearningTestResult(history, { id: 'new' });
  assert.equal(updated.length, 100);
  assert.equal(updated[0].id, 'new');
  assert.equal(updated.some(result => result.id === '99'), false);
  assert.equal(history.length, 100, 'the original history is not mutated');
});

test('reset creates empty legacy and new progress collections', () => {
  assert.deepEqual(emptyProgress(), {
    completed: [],
    learned: [],
    quizResults: [],
    learningTestResults: [],
    completedUnits: []
  });
});
