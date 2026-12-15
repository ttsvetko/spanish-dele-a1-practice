export class SerializedWriteQueue {
  #tail = Promise.resolve();

  enqueue(operation) {
    const result = this.#tail.catch(() => undefined).then(operation);
    this.#tail = result.then(() => undefined, () => undefined);
    return result;
  }
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function mergeResults(remote = [], local = []) {
  const unique = new Map();
  for (const result of [...asArray(remote), ...asArray(local)]) {
    const key = result?.id == null ? Symbol('legacy-result') : String(result.id);
    unique.set(key, result);
  }
  return [...unique.values()]
    .sort((a, b) => String(b?.date ?? '').localeCompare(String(a?.date ?? '')))
    .slice(0, 100);
}

export function mergeProgress(cloud, local) {
  const remote = cloud ?? {};
  const current = local ?? {};
  return {
    completed: [...new Set([...asArray(remote.completed), ...asArray(current.completed)])]
      .sort((a, b) => a - b),
    learned: [...new Set([...asArray(remote.learned), ...asArray(current.learned)])],
    quizResults: mergeResults(remote.quizResults, current.quizResults),
    learningTestResults: mergeResults(remote.learningTestResults, current.learningTestResults),
    completedUnits: [...new Set([...asArray(remote.completedUnits), ...asArray(current.completedUnits)].filter(value => typeof value === 'string'))].sort()
  };
}
