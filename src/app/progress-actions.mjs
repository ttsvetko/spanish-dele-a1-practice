export function toggleCompletedUnit(completed, unitIndex) {
  return completed.includes(unitIndex)
    ? completed.filter(index => index !== unitIndex)
    : [...completed, unitIndex];
}

export function migrateLegacyUnitProgress(completedIndices, units) {
  const completed = new Set(Array.isArray(completedIndices) ? completedIndices : []);
  return (Array.isArray(units) ? units : [])
    .filter(unit => {
      const match = /^unidad-(\\d+)$/.exec(String(unit?.id || ''));
      return match && completed.has(Number(match[1]));
    })
    .map(unit => unit.id);
}

export function addLearnedWord(learned, word) {
  if (!word || learned.includes(word)) return learned;
  return [...learned, word];
}

export function prependQuizResult(results, result) {
  return [result, ...results];
}

export function prependLearningTestResult(results, result, limit = 100) {
  return [result, ...results].slice(0, limit);
}

export function emptyProgress() {
  return {
    completed: [],
    learned: [],
    quizResults: [],
    learningTestResults: [],
    completedUnits: []
  };
}
