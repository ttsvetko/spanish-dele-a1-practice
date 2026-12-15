export function toggleCompletedUnit(completed, unitIndex) {
  return completed.includes(unitIndex)
    ? completed.filter(index => index !== unitIndex)
    : [...completed, unitIndex];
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
