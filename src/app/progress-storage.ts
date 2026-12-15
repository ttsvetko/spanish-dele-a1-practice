import type { LearningProgress } from './progress-data';

const STORAGE_KEYS = {
  completed: 'a1done',
  learned: 'a1words',
  quizResults: 'a1quiz',
  learningTestResults: 'learningTestResults',
  completedUnits: 'completedUnits'
} as const;

export interface ProgressStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function readArray(storage: ProgressStorage, key: string): unknown[] {
  try {
    const value: unknown = JSON.parse(storage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function readProgress(storage: ProgressStorage): LearningProgress {
  return {
    completed: readArray(storage, STORAGE_KEYS.completed) as number[],
    learned: readArray(storage, STORAGE_KEYS.learned) as string[],
    quizResults: readArray(storage, STORAGE_KEYS.quizResults),
    learningTestResults: readArray(storage, STORAGE_KEYS.learningTestResults),
    completedUnits: readArray(storage, STORAGE_KEYS.completedUnits).filter((value): value is string => typeof value === 'string')
  };
}

export function writeProgress(storage: ProgressStorage, progress: LearningProgress): void {
  storage.setItem(STORAGE_KEYS.completed, JSON.stringify(progress.completed));
  storage.setItem(STORAGE_KEYS.learned, JSON.stringify(progress.learned));
  storage.setItem(STORAGE_KEYS.quizResults, JSON.stringify(progress.quizResults));
  storage.setItem(STORAGE_KEYS.learningTestResults, JSON.stringify(progress.learningTestResults));
  storage.setItem(STORAGE_KEYS.completedUnits, JSON.stringify(progress.completedUnits || []));
}
