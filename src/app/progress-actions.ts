export interface ProgressUnit {
  id: string;
}

export interface A1Progress {
  completed?: number[];
  completedUnits?: string[];
  [key: string]: any;
}

export function toggleCompletedUnit(completed: number[], unitIndex: number): number[] {
  return completed.includes(unitIndex)
    ? completed.filter(index => index !== unitIndex)
    : [...completed, unitIndex];
}

export function unitProgressKey(levelId: string, unitId: string): string {
  return `${levelId}/${unitId}`;
}

export function migrateCompletedUnitKeys(
  completedUnits: unknown,
  units: ProgressUnit[],
  levelId = 'A1'
): string[] {
  const knownIds = new Set((Array.isArray(units) ? units : []).map(unit => String(unit?.id || '')));
  return [...new Set((Array.isArray(completedUnits) ? completedUnits : [])
    .filter((value): value is string => typeof value === 'string')
    .map(value => {
      if (value.includes('/')) return value;
      if (knownIds.has(value)) return unitProgressKey(levelId, value);
      return `legacy/${value}`;
    }))].sort();
}

export function migrateLegacyUnitProgress(
  completedIndices: unknown,
  units: ProgressUnit[],
  levelId = 'A1'
): string[] {
  const completed = new Set(Array.isArray(completedIndices) ? completedIndices : []);
  return (Array.isArray(units) ? units : [])
    .filter(unit => {
      const match = /^unidad-(\\d+)$/.exec(String(unit?.id || ''));
      return match && completed.has(Number(match[1]));
    })
    .map(unit => unitProgressKey(levelId, unit.id));
}

export function addLearnedWord(learned: string[], word: string | null | undefined): string[] {
  if (!word || learned.includes(word)) return learned;
  return [...learned, word];
}

export function prependQuizResult<T>(results: T[], result: T): T[] {
  return [result, ...results];
}

export function prependLearningTestResult<T>(results: T[], result: T, limit = 100): T[] {
  return [result, ...results].slice(0, limit);
}

export function emptyProgress() {
  return {
    completed: [] as number[],
    learned: [] as string[],
    quizResults: [] as any[],
    learningTestResults: [] as any[],
    completedUnits: [] as string[]
  };
}

export function migrateA1Progress<T extends A1Progress>(
  progress: T | null | undefined,
  units: ProgressUnit[]
): T & { completedUnits: string[] } {
  const current = progress ?? {} as T;
  const completedUnits = [
    ...migrateCompletedUnitKeys(current.completedUnits, units, 'A1'),
    ...migrateLegacyUnitProgress(current.completed, units, 'A1')
  ];
  return {
    ...current,
    completedUnits: [...new Set(completedUnits)].sort()
  };
}
