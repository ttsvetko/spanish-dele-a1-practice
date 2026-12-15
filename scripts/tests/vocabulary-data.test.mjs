import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseCsv } from '../../src/app/csv-parser.mjs';

const root = new URL('../../', import.meta.url);

test('CSV parser supports quoted commas, escaped quotes, CRLF and empty cells', () => {
  assert.deepEqual(parseCsv('id,text,note\r\n1,"hola, mundo","Dijo ""sí"""\r\n2,adiós,\r\n'), [
    ['id', 'text', 'note'],
    ['1', 'hola, mundo', 'Dijo "sí"'],
    ['2', 'adiós', '']
  ]);
});

test('vocabulary CSV has unique IDs and complete bilingual entries with valid unit numbers', async () => {
  const csv = await readFile(new URL('assets/data/vocabulary.csv', root), 'utf8');
  const [headers, ...rows] = parseCsv(csv);
  const index = (name) => headers.indexOf(name);
  for (const column of ['id', 'spanish', 'bulgarian', 'unit', 'level']) {
    assert.ok(index(column) >= 0, 'missing vocabulary column: ' + column);
  }
  const ids = rows.map(row => row[index('id')]);
  assert.equal(new Set(ids).size, ids.length, 'vocabulary IDs must be unique');
  for (const [position, row] of rows.entries()) {
    assert.ok(row[index('spanish')]?.trim(), 'missing Spanish entry at row ' + (position + 2));
    assert.ok(row[index('bulgarian')]?.trim(), 'missing Bulgarian translation at row ' + (position + 2));
    assert.ok(Number.isInteger(Number(row[index('unit')])), 'invalid unit at row ' + (position + 2));
    assert.ok(row[index('level')]?.trim(), 'missing CEFR level at row ' + (position + 2));
  }
});

test('verb data uses unique IDs and conjugations reference known verbs', async () => {
  const verbCsv = await readFile(new URL('assets/data/verbs.csv', root), 'utf8');
  const conjugationCsv = await readFile(new URL('assets/data/verb_conjugations.csv', root), 'utf8');
  const [verbHeaders, ...verbs] = parseCsv(verbCsv);
  const [conjugationHeaders, ...conjugations] = parseCsv(conjugationCsv);
  const verbId = verbHeaders.indexOf('id');
  const conjugationVerbId = conjugationHeaders.indexOf('verb_id');
  const ids = verbs.map(row => row[verbId]);
  assert.equal(new Set(ids).size, ids.length, 'verb IDs must be unique');
  const known = new Set(ids);
  for (const [position, row] of conjugations.entries()) {
    assert.ok(known.has(row[conjugationVerbId]), 'unknown verb reference at conjugation row ' + (position + 2));
    assert.ok(row[conjugationHeaders.indexOf('form')]?.trim(), 'empty conjugation at row ' + (position + 2));
  }
});
