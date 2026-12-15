import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleCompletedUnit,
  unitProgressKey,
  addLearnedWord,
  prependQuizResult,
  prependLearningTestResult,
  emptyProgress,
  migrateLegacyUnitProgress,
  migrateCompletedUnitKeys,
  migrateA1Progress
} from '../../src/app/progress-actions.mjs';
import { mergeProgress } from '../../src/app/progress-data.mjs';

test('marks an A1 unit complete and toggles it back off', () => {
  assert.deepEqual(toggleCompletedUnit([0, 2], 1), [0, 2, 1]);
  assert.deepEqual(toggleCompletedUnit([0, 1, 2], 1), [0, 2]);
});


test('scopes stable unit progress keys by level', () => {
  assert.equal(unitProgressKey('A1', 'unidad-1'), 'A1/unidad-1');
  assert.equal(unitProgressKey('A2', 'unidad-1'), 'A2/unidad-1');
  assert.notEqual(unitProgressKey('A1', 'unidad-1'), unitProgressKey('A2', 'unidad-1'));
});

test('migrates old unscoped unit keys and preserves unknown legacy entries safely', () => {
  const units = [{ id: 'unidad-0' }, { id: 'unidad-1' }];
  assert.deepEqual(
    migrateCompletedUnitKeys(['unidad-0', 'A2/unidad-1', 'orphan-unit'], units),
    ['A1/unidad-0', 'A2/unidad-1', 'legacy/orphan-unit']
  );
  assert.deepEqual(migrateCompletedUnitKeys(['unidad-1'], units, 'A2'), ['A2/unidad-1']);
});

test('migrates legacy A1 numeric completion indexes to level-scoped stable keys', () => {
  const units = [
    { id: 'unidad-0', title: 'Introducción' },
    { id: 'unidad-1', title: 'Unidad 1' },
    { id: 'unidad-2', title: 'Unidad 2' }
  ];
  assert.deepEqual(migrateLegacyUnitProgress([0, 2, 99], units), ['A1/unidad-0', 'A1/unidad-2']);
  assert.deepEqual(migrateLegacyUnitProgress([1], units, 'A2'), ['A2/unidad-1']);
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

test('legacy A1 migration is idempotent and preserves already-scoped progress', () => {
  const units = [{ id: 'unidad-0' }, { id: 'unidad-1' }, { id: 'unidad-2' }];
  const firstPass = [
    ...migrateCompletedUnitKeys(['unidad-1', 'A2/unidad-1', 'legacy/custom'], units, 'A1'),
    ...migrateLegacyUnitProgress([0, 1, 1, 99], units, 'A1')
  ];
  const secondPass = migrateCompletedUnitKeys(firstPass, units, 'A1');
  assert.deepEqual(secondPass, [
    'A1/unidad-0',
    'A1/unidad-1',
    'A2/unidad-1',
    'legacy/custom'
  ]);
});

test('legacy numeric migration ignores malformed indexes and unknown unit shapes', () => {
  const units = [
    { id: 'unidad-0' },
    { id: 'unidad-2' },
    { id: 'custom-unit' },
    { id: 'unidad-not-a-number' }
  ];
  assert.deepEqual(
    migrateLegacyUnitProgress([0, '2', -1, 1.5, 99, null], units),
    ['A1/unidad-0']
  );
});


test('merges late cloud progress then applies the production A1 migration idempotently', () => {
  const units = [{ id: 'unidad-0' }, { id: 'unidad-1' }, { id: 'unidad-2' }];

  // The catalogue is ready first; local legacy progress is migrated.
  const localAfterInitialMigration = migrateA1Progress({
    completed: [0],
    completedUnits: [],
    learned: ['hola'],
    quizResults: [],
    learningTestResults: []
  }, units);
  assert.deepEqual(localAfterInitialMigration.completedUnits, ['A1/unidad-0']);

  // Cloud data arrives later with both numeric and unscoped legacy completions.
  const mergedAfterCloudLoad = mergeProgress({
    completed: [2],
    completedUnits: ['unidad-1'],
    learned: ['gracias'],
    quizResults: [],
    learningTestResults: []
  }, localAfterInitialMigration);

  const migratedAfterMerge = migrateA1Progress(mergedAfterCloudLoad, units);
  assert.deepEqual(migratedAfterMerge.completed, [0, 2]);
  assert.deepEqual(migratedAfterMerge.completedUnits, [
    'A1/unidad-0',
    'A1/unidad-1',
    'A1/unidad-2'
  ]);
  assert.deepEqual(migratedAfterMerge.learned, ['gracias', 'hola']);

  // Re-running the same production function must not duplicate or alter data.
  assert.deepEqual(migrateA1Progress(migratedAfterMerge, units), migratedAfterMerge);
});
