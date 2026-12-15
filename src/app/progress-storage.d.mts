import type { LearningProgress } from './progress-data.mjs';

export interface ProgressStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export declare function readProgress(storage: ProgressStorage): LearningProgress;
export declare function writeProgress(storage: ProgressStorage, progress: LearningProgress): void;
