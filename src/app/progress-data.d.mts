export declare class SerializedWriteQueue {
  enqueue<T>(operation: () => Promise<T> | T): Promise<T>;
}
export interface LearningProgress {
  completed: number[];
  learned: string[];
  quizResults: any[];
  learningTestResults: any[];
  completedUnits: string[];
}
export declare function mergeProgress(cloud: Partial<LearningProgress> | null | undefined, local: Partial<LearningProgress>): LearningProgress;
