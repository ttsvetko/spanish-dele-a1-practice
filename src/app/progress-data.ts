export interface LearningProgress {
  completed: number[];
  learned: string[];
  quizResults: any[];
  learningTestResults: any[];
  completedUnits: string[];
}

type ProgressResult = { id?: string | number | null; date?: string; [key: string]: any };
type PartialProgress = Partial<LearningProgress>;

export class SerializedWriteQueue {
  #tail: Promise<void> = Promise.resolve();

  enqueue<T>(operation: () => Promise<T> | T): Promise<T> {
    const result = this.#tail.catch(() => undefined).then(operation);
    this.#tail = result.then(() => undefined, () => undefined);
    return result;
  }
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? value as T[] : [];
}

function mergeResults(remote: unknown = [], local: unknown = []): ProgressResult[] {
  const unique = new Map<string | symbol, ProgressResult>();
  for (const result of [...asArray<ProgressResult>(remote), ...asArray<ProgressResult>(local)]) {
    const key = result?.id == null ? Symbol('legacy-result') : String(result.id);
    unique.set(key, result);
  }
  return [...unique.values()]
    .sort((a, b) => String(b?.date ?? '').localeCompare(String(a?.date ?? '')))
    .slice(0, 100);
}

export function mergeProgress(
  cloud: PartialProgress | null | undefined,
  local: PartialProgress
): LearningProgress {
  const remote = cloud ?? {};
  const current = local ?? {};
  return {
    completed: [...new Set([...asArray<number>(remote.completed), ...asArray<number>(current.completed)])]
      .sort((a, b) => a - b),
    learned: [...new Set([...asArray<string>(remote.learned), ...asArray<string>(current.learned)])],
    quizResults: mergeResults(remote.quizResults, current.quizResults),
    learningTestResults: mergeResults(remote.learningTestResults, current.learningTestResults),
    completedUnits: [...new Set([
      ...asArray<unknown>(remote.completedUnits),
      ...asArray<unknown>(current.completedUnits)
    ].filter((value): value is string => typeof value === 'string'))].sort()
  };
}
