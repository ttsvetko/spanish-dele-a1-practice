export declare function createFlashcardDeck(vocab?: any[], unit?: number | null, learned?: string[], random?: () => number, includeLearned?: boolean): any[];
export declare function restoreFlashcardDeck(vocab?: any[], unit?: number | null, learned?: string[], targetId?: string | null, random?: () => number, includeLearned?: boolean): { deck: any[]; index: number };
