export function createFlashcardDeck(vocab = [], unit = null, learned = [], random = Math.random, includeLearned = false) {
  const deck = vocab.filter(word => (unit === null || word[0] === unit) && (includeLearned ? learned.includes(word[1]) : !learned.includes(word[1])));
  for (let index = deck.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

export function restoreFlashcardDeck(vocab = [], unit = null, learned = [], targetId = null, random = Math.random, includeLearned = false) {
  const deck = createFlashcardDeck(vocab, unit, learned, random, includeLearned);
  if (targetId !== null && targetId !== undefined) {
    const target = vocab.find(word => String(word[3]) === String(targetId) && (unit === null || word[0] === unit) && (!includeLearned || learned.includes(word[1])));
    if (target && !deck.some(word => String(word[3]) === String(targetId))) deck.unshift(target);
    const index = deck.findIndex(word => String(word[3]) === String(targetId));
    if (index >= 0) return { deck, index };
  }
  return { deck, index: 0 };
}
