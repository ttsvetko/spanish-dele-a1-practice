const STORAGE_KEYS = {
  completed: 'a1done',
  learned: 'a1words',
  quizResults: 'a1quiz',
  learningTestResults: 'learningTestResults',
  completedUnits: 'completedUnits'
};

function readArray(storage, key) {
  try {
    const value = JSON.parse(storage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function readProgress(storage) {
  return {
    completed: readArray(storage, STORAGE_KEYS.completed),
    learned: readArray(storage, STORAGE_KEYS.learned),
    quizResults: readArray(storage, STORAGE_KEYS.quizResults),
    learningTestResults: readArray(storage, STORAGE_KEYS.learningTestResults),
    completedUnits: readArray(storage, STORAGE_KEYS.completedUnits).filter(value => typeof value === 'string')
  };
}

export function writeProgress(storage, progress) {
  storage.setItem(STORAGE_KEYS.completed, JSON.stringify(progress.completed));
  storage.setItem(STORAGE_KEYS.learned, JSON.stringify(progress.learned));
  storage.setItem(STORAGE_KEYS.quizResults, JSON.stringify(progress.quizResults));
  storage.setItem(STORAGE_KEYS.learningTestResults, JSON.stringify(progress.learningTestResults));
  storage.setItem(STORAGE_KEYS.completedUnits, JSON.stringify(progress.completedUnits || []));
}
