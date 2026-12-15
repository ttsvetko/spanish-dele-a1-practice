import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { createFlashcardDeck, restoreFlashcardDeck } from '../../src/app/flashcard-data.mjs';
const root = new URL('../../', import.meta.url);
async function loadLegacyPracticeData() { const source = await readFile(new URL('assets/js/practice.js', root), 'utf8'); const window = {}; vm.runInNewContext(source, { window }); return window; }

test('flashcard deck filters by unit and excludes learned words', () => {
 const vocab = [[0,'hola','здравей','hola'],[0,'adiós','довиждане','adios'],[1,'casa','къща','casa']];
 const deck = createFlashcardDeck(vocab, 0, ['hola'], () => 0);
 assert.deepEqual(deck, [vocab[1]]);
});

test('flashcard shuffle keeps every eligible word exactly once', () => {
 const vocab = Array.from({length:8},(_,i)=>[i%2,'es'+i,'bg'+i,'id'+i]);
 const deck = createFlashcardDeck(vocab, null, [], () => 0.25);
 assert.equal(deck.length, vocab.length);
 assert.deepEqual(new Set(deck.map(word=>word[3])), new Set(vocab.map(word=>word[3])));
});

test('direct flashcard URL restores the requested card, including a learned card', () => {
 const vocab = [[0,'hola','здравей','hola'],[1,'casa','къща','casa']];
 const restored = restoreFlashcardDeck(vocab, 0, ['hola'], 'hola', () => 0);
 assert.equal(restored.deck[restored.index][3], 'hola');
});

test('learned-card review restores the complete learned deck after direct navigation', () => {\n const vocab = [[0,'hola','здравей','hola'],[0,'adiós','довиждане','adios'],[1,'casa','къща','casa']];\n const restored = restoreFlashcardDeck(vocab, 0, ['hola','adiós'], 'adios', () => 0, true);\n assert.deepEqual(restored.deck.map(word=>word[3]), ['hola','adios']);\n assert.equal(restored.deck[restored.index][3], 'adios');\n});\n\ntest('learned-card review restores the complete learned deck after direct navigation', () => {
 const vocab = [[0,'hola','здравей','hola'],[0,'adiós','довиждане','adios'],[1,'casa','къща','casa']];
 const restored = restoreFlashcardDeck(vocab, 0, ['hola','adiós'], 'adios', () => 0, true);
 assert.deepEqual(restored.deck.map(word=>word[3]), ['hola','adios']);
 assert.equal(restored.deck[restored.index][3], 'adios');
});

test('flashcard URL cannot inject a word from another unit into the selected unit', () => {
 const vocab = [[0,'hola','здравей','hola'],[1,'casa','къща','casa']];
 const restored = restoreFlashcardDeck(vocab, 0, [], 'casa', () => 0);
 assert.equal(restored.deck.some(word=>word[3]==='casa'), false);
 assert.equal(restored.deck[restored.index][3], 'hola');
});

test('legacy A1 practice quiz retains valid question and answer structure', async () => {
 const data = await loadLegacyPracticeData();
 assert.ok(Array.isArray(data.QUIZ) && data.QUIZ.length > 0);
 for (const [index, question] of data.QUIZ.entries()) {
  assert.equal(typeof question.q, 'string', 'QUIZ['+index+'] question');
  assert.ok(Array.isArray(question.a) && question.a.length >= 2, 'QUIZ['+index+'] choices');
  assert.ok(Number.isInteger(question.c) && question.c >= 0 && question.c < question.a.length, 'QUIZ['+index+'] correct answer');
  assert.equal(typeof question.why, 'string', 'QUIZ['+index+'] explanation');
 }
});

test('all legacy general A1 tests retain their IDs and valid ten-question sets', async () => {
 const data = await loadLegacyPracticeData();
 assert.ok(Array.isArray(data.GENERAL_TESTS));
 assert.equal(data.GENERAL_TESTS.length, 6);
 assert.deepEqual(Array.from(data.GENERAL_TESTS, item=>item.id), ['easy','medium','hot','easy2','medium2','hot2']);
 for (const testData of data.GENERAL_TESTS) {
  assert.ok(Array.isArray(testData.questions), testData.id+' questions');
  assert.equal(testData.questions.length, 10, testData.id+' question count');
  for (const [index, question] of testData.questions.entries()) {
   assert.equal(typeof question.q, 'string', testData.id+'['+index+'] question');
   assert.ok(Array.isArray(question.a) && question.a.length >= 2, testData.id+'['+index+'] choices');
   assert.ok(Number.isInteger(question.c) && question.c >= 0 && question.c < question.a.length, testData.id+'['+index+'] correct answer');
   assert.equal(typeof question.why, 'string', testData.id+'['+index+'] explanation');
  }
 }
});

test('legacy quiz navigation and result rendering hooks remain wired', async () => {
 const source = await readFile(new URL('src/app/app.component.ts', root), 'utf8');
 const template = await readFile(new URL('src/app/app.component.html', root), 'utf8');
 for (const token of ['startTest(', 'chooseAnswer(', 'nextQuestion(', 'previousQuestion(', 'restartTest(', 'prependQuizResult(']) assert.ok(source.includes(token), 'missing component handler: '+token);
 assert.match(template, /Общи тестове A1/);
 assert.match(template, /Повтори теста/);
 assert.match(template, /Правилен отговор/);
});
test('browser back and forward re-apply the route and clear stale quiz results', async () => {
  const source = await readFile(new URL('src/app/app.component.ts', root), 'utf8');
  assert.match(source, /addEventListener\('popstate',[\s\S]*applyLocation\(\)/);
  assert.match(source, /addEventListener\('pageshow',[\s\S]*applyLocation\(\)/);
  assert.match(source, /this\.answers=\{\};this\.resultShown=false/);
  assert.match(source, /restoreFlashcardDeck\(this\.vocab,this\.cardUnit,this\.learned,p\[2\]\?\?null\)/);
});
