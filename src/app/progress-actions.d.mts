export declare function toggleCompletedUnit(completed: number[], unitIndex: number): number[];
export declare function unitProgressKey(levelId: string, unitId: string): string;
export declare function migrateCompletedUnitKeys(completedUnits: string[], units: Array<{ id: string }>, levelId?: string): string[];
export declare function migrateLegacyUnitProgress(completedIndices: number[], units: Array<{ id: string }>, levelId?: string): string[];
export declare function addLearnedWord(learned: string[], word: string | null | undefined): string[];
export declare function prependQuizResult<T>(results: T[], result: T): T[];
export declare function prependLearningTestResult<T>(results: T[], result: T, limit?: number): T[];
export declare function emptyProgress(): {
  completed: number[];
  learned: string[];
  quizResults: any[];
  learningTestResults: any[];
  completedUnits: string[];
};

export declare function migrateA1Progress<T extends { completed?: number[]; completedUnits?: string[] }>(progress: T | null | undefined, units: Array<{ id: string }>): T & { completedUnits: string[] };
