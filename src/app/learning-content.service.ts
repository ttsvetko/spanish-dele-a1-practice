import { Injectable } from '@angular/core';
import { LearningLevel, LearningTest } from './learning-content.models';

const CONTENT_ROOT = 'assets/content/tests/';
const QUESTION_TYPES = new Set(['single-choice', 'multiple-choice', 'short-answer', 'fill-in-the-blanks', 'matching', 'ordering', 'true-false', 'dropdown', 'categorization']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Невалидно поле "' + field + '" в тестовия файл.');
  return value;
}

function validateTest(value: unknown): LearningTest {
  if (!isRecord(value)) throw new Error('Данните на теста трябва да са JSON обект.');
  if (value['schemaVersion'] !== 1) throw new Error('Неподдържана версия на схемата на теста.');
  const level = requireString(value['level'], 'level');
  if (!['A1', 'A2', 'B1', 'B2'].includes(level)) throw new Error('Непознато CEFR ниво: ' + level);
  requireString(value['id'], 'id');
  requireString(value['title'], 'title');
  const questions = value['questions'];
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Тестът трябва да съдържа поне един въпрос.');
  const ids = new Set<string>();
  for (const [index, raw] of questions.entries()) {
    if (!isRecord(raw)) throw new Error('Въпрос ' + (index + 1) + ' не е обект.');
    const id = requireString(raw['id'], 'questions[' + index + '].id');
    if (ids.has(id)) throw new Error('Дублиран ID на въпрос: ' + id);
    ids.add(id);
    const type = requireString(raw['type'], 'questions[' + index + '].type');
    if (!QUESTION_TYPES.has(type)) throw new Error('Неподдържан тип въпрос: ' + type);
    requireString(raw['prompt'], 'questions[' + index + '].prompt');
    requireString(raw['feedback'], 'questions[' + index + '].feedback');
    if (typeof raw['points'] !== 'number' || !Number.isFinite(raw['points']) || raw['points'] <= 0) {
      throw new Error('Въпросът "' + id + '" трябва да има points > 0.');
    }
  }
  return value as unknown as LearningTest;
}

@Injectable({ providedIn: 'root' })
export class LearningContentService {
  /** Loads a Markdown test containing exactly one fenced JSON block. */
  async loadTest(path: string): Promise<LearningTest> {
    if (!path.startsWith(CONTENT_ROOT) || !path.endsWith('.md') || path.includes('..')) {
      throw new Error('Невалиден път към тестово съдържание.');
    }
    const response = await fetch(path);
    if (!response.ok) throw new Error('Тестът не можа да бъде зареден (' + response.status + ').');
    const markdown = await response.text();
    const blocks = [...markdown.matchAll(/```json\s*([\s\S]*?)\s*```/g)];
    if (blocks.length !== 1) throw new Error('Тестовият Markdown файл трябва да съдържа точно един JSON блок.');
    let parsed: unknown;
    try { parsed = JSON.parse(blocks[0][1]); }
    catch { throw new Error('JSON блокът в тестовия файл е невалиден.'); }
    return validateTest(parsed);
  }
}