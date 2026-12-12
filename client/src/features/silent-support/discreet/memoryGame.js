const SYMBOLS = [
  ["🍎", "apple"],
  ["🍋", "lemon"],
  ["🍇", "grapes"],
  ["🍓", "strawberry"],
  ["🌻", "sunflower"],
  ["🐢", "turtle"],
  ["⚽", "football"],
  ["🚲", "bicycle"],
];

export function createDeck() {
  const deck = SYMBOLS.flatMap(([symbol, name]) => [
    { symbol, name },
    { symbol, name },
  ]);

  for (let index = deck.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[target]] = [deck[target], deck[index]];
  }

  return deck;
}
