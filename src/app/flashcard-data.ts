export type FlashcardWord = any[];

export function createFlashcardDeck(
  vocab: FlashcardWord[] = [],
  unit: number | null = null,
  learned: string[] = [],
  random: () => number = Math.random,
  includeLearned = false
): FlashcardWord[] {
  const deck = vocab.filter(word =>
    (unit === null || word[0] === unit) &&
    (includeLearned ? learned.includes(word[1]) : !learned.includes(word[1]))
  );
  for (let index = deck.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

export function restoreFlashcardDeck(
  vocab: FlashcardWord[] = [],
  unit: number | null = null,
  learned: string[] = [],
  targetId: string | null = null,
  random: () => number = Math.random,
  includeLearned = false
): { deck: FlashcardWord[]; index: number } {
  const deck = createFlashcardDeck(vocab, unit, learned, random, includeLearned);
  if (targetId !== null && targetId !== undefined) {
    const target = vocab.find(word =>
      String(word[3]) === String(targetId) &&
      (unit === null || word[0] === unit) &&
      (!includeLearned || learned.includes(word[1]))
    );
    if (target && !deck.some(word => String(word[3]) === String(targetId))) deck.unshift(target);
    const index = deck.findIndex(word => String(word[3]) === String(targetId));
    if (index >= 0) return { deck, index };
  }
  return { deck, index: 0 };
}
