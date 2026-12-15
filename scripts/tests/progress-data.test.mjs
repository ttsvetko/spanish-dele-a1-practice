import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress, SerializedWriteQueue } from '../../src/app/progress-data.mjs';

test('merges local and cloud progress without losing entries', () => {
  const merged = mergeProgress(
    { completed: [0, 2], learned: ['hola'], quizResults: [], learningTestResults: [] },
    { completed: [1, 2], learned: ['hola', 'gracias'], quizResults: [], learningTestResults: [] }
  );
  assert.deepEqual(merged.completed, [0, 1, 2]);
  assert.deepEqual(merged.learned, ['hola', 'gracias']);
  assert.deepEqual(merged.completedUnits, []);
});


test('merges stable completed unit IDs from cloud and local progress', () => {
  const merged = mergeProgress(
    { completedUnits: ['unidad-1', 'unidad-2'] },
    { completedUnits: ['unidad-2', 'unidad-3'] }
  );
  assert.deepEqual(merged.completedUnits, ['unidad-1', 'unidad-2', 'unidad-3']);
});

test('keeps same unit IDs isolated across levels during cloud merge', () => {
  const merged = mergeProgress(
    { completedUnits: ['A1/unidad-1'] },
    { completedUnits: ['A2/unidad-1'] }
  );
  assert.deepEqual(merged.completedUnits, ['A1/unidad-1', 'A2/unidad-1']);
});

test('deduplicates identified results, keeps newest first and caps history at 100', () => {
  const cloud = Array.from({ length: 70 }, (_, i) => ({ id: String(i), date: new Date(2026, 0, i + 1).toISOString() }));
  const local = [
    { id: '69', date: '2026-12-01T00:00:00.000Z', score: 9 },
    { id: 'new', date: '2026-12-02T00:00:00.000Z' }
  ];
  const merged = mergeProgress({ quizResults: cloud }, { quizResults: local });
  assert.equal(merged.quizResults.length, 71);
  assert.equal(merged.quizResults[0].id, 'new');
  assert.equal(merged.quizResults.find(item => item.id === '69').score, 9);
});

test('does not collapse legacy results that have no id', () => {
  const merged = mergeProgress(
    { quizResults: [{ date: '2026-01-01' }, { date: '2026-01-02' }] },
    { quizResults: [{ date: '2026-01-03' }] }
  );
  assert.equal(merged.quizResults.length, 3);
});

test('ignores malformed cloud and local progress collections safely', () => {
  const merged = mergeProgress(
    { completed: '0,1', learned: null, quizResults: {}, learningTestResults: 'invalid' },
    { completed: [2], learned: ['hola'], quizResults: [{ id: 'local', date: '2026-01-01' }], learningTestResults: null }
  );
  assert.deepEqual(merged.completed, [2]);
  assert.deepEqual(merged.learned, ['hola']);
  assert.deepEqual(merged.quizResults.map(item => item.id), ['local']);
  assert.deepEqual(merged.learningTestResults, []);
});

test('serializes writes in invocation order', async () => {
  const queue = new SerializedWriteQueue();
  const events = [];
  let releaseFirst;
  const firstGate = new Promise(resolve => { releaseFirst = resolve; });
  const first = queue.enqueue(async () => {
    events.push('first-start');
    await firstGate;
    events.push('first-end');
  });
  const second = queue.enqueue(async () => { events.push('second'); });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['first-start']);
  releaseFirst();
  await Promise.all([first, second]);
  assert.deepEqual(events, ['first-start', 'first-end', 'second']);
});

test('continues processing after a failed write', async () => {
  const queue = new SerializedWriteQueue();
  const events = [];
  await assert.rejects(queue.enqueue(async () => {
    events.push('failed');
    throw new Error('network');
  }), /network/);
  await queue.enqueue(async () => { events.push('recovered'); });
  assert.deepEqual(events, ['failed', 'recovered']);
});
