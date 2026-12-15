export declare function createFlashcardDeck(vocab?: any[], unit?: number | null, learned?: string[], random?: () => number): any[];
export declare function restoreFlashcardDeck(vocab?: any[], unit?: number | null, learned?: string[], targetId?: string | null, random?: () => number): { deck: any[]; index: number };
