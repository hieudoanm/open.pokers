export const RANKS = [
  'A',
  'K',
  'Q',
  'J',
  '10',
  '9',
  '8',
  '7',
  '6',
  '5',
  '4',
  '3',
  '2'
];

export const SUITS = [
  { value: 's', label: '♠ Spades' },
  { value: 'h', label: '♥ Hearts' },
  { value: 'd', label: '♦ Diamonds' },
  { value: 'c', label: '♣ Clubs' }
];

export interface CardSlot {
  rank: string;
  suit: string;
}

export const emptySlots = (count: number): CardSlot[] =>
  Array.from({ length: count }, () => ({ rank: '', suit: '' }));

export const cardFromSlot = (slot: CardSlot): string =>
  slot.rank && slot.suit ? `${slot.rank}${slot.suit}` : '';

const CARD_DECK: CardSlot[] = SUITS.flatMap((suit) =>
  RANKS.map((rank) => ({ rank, suit: suit.value }))
);

export const drawRandomSlots = (
  count: number,
  excluded: Set<string>
): CardSlot[] => {
  const available = CARD_DECK.filter(
    (slot) => !excluded.has(cardFromSlot(slot))
  );
  const drawn: CardSlot[] = [];
  for (let index = 0; index < count && available.length > 0; index += 1) {
    const drawIndex = Math.floor(Math.random() * available.length);
    const [card] = available.splice(drawIndex, 1);
    drawn.push(card);
  }
  return drawn;
};

export const updateSlot = (
  slots: CardSlot[],
  index: number,
  patch: Partial<CardSlot>
): CardSlot[] =>
  slots.map((slot, slotIndex) =>
    slotIndex === index ? { ...slot, ...patch } : slot
  );

export const cardImageSrc = (card: string): string => {
  const suit = card.at(-1)?.toUpperCase() ?? 'S';
  const rank = card.slice(0, -1).toUpperCase();
  const fileRank = rank === '10' || rank === 'T' ? '0' : rank;
  return `/cards/${suit}/${fileRank}${suit}.png`;
};

export const slotCards = (slots: CardSlot[]): string[] =>
  slots.map(cardFromSlot).filter(Boolean);

export const hasIncompleteSlot = (slots: CardSlot[]): boolean =>
  slots.some((slot) => Boolean(slot.rank) !== Boolean(slot.suit));
