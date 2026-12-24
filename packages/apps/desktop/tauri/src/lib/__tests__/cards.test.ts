import { describe, expect, it } from 'vitest';

import {
  cardFromSlot,
  cardImageSrc,
  drawRandomSlots,
  emptySlots,
  hasIncompleteSlot,
  RANKS,
  slotCards,
  SUITS,
  updateSlot
} from '@/lib/cards';

describe('cards helpers', () => {
  it('builds a full 52-card deck of rank/suit pairs', () => {
    expect(RANKS).toHaveLength(13);
    expect(SUITS).toHaveLength(4);
  });

  it('emptySlots returns blank slots', () => {
    expect(emptySlots(3)).toEqual([
      { rank: '', suit: '' },
      { rank: '', suit: '' },
      { rank: '', suit: '' }
    ]);
  });

  it('cardFromSlot joins rank and suit only when both are set', () => {
    expect(cardFromSlot({ rank: 'A', suit: 's' })).toBe('As');
    expect(cardFromSlot({ rank: 'A', suit: '' })).toBe('');
    expect(cardFromSlot({ rank: '', suit: 'h' })).toBe('');
  });

  it('slotCards filters empty slots', () => {
    expect(
      slotCards([
        { rank: 'K', suit: 'd' },
        { rank: '', suit: '' },
        { rank: 'Q', suit: 'c' }
      ])
    ).toEqual(['Kd', 'Qc']);
  });

  it('hasIncompleteSlot detects partial selections', () => {
    expect(hasIncompleteSlot([{ rank: 'A', suit: '' }])).toBe(true);
    expect(hasIncompleteSlot([{ rank: 'A', suit: 's' }])).toBe(false);
    expect(hasIncompleteSlot([{ rank: '', suit: '' }])).toBe(false);
  });

  it('updateSlot patches a single slot immutably', () => {
    const slots = [
      { rank: 'A', suit: 's' },
      { rank: 'K', suit: 'h' }
    ];
    const next = updateSlot(slots, 1, { rank: 'Q' });
    expect(next[1]).toEqual({ rank: 'Q', suit: 'h' });
    expect(slots[1].rank).toBe('K');
  });

  it('drawRandomSlots returns unique cards excluding given ones', () => {
    const drawn = drawRandomSlots(5, new Set(['As', 'Ah']));
    expect(drawn).toHaveLength(5);
    const tokens = drawn.map(cardFromSlot);
    expect(new Set(tokens).size).toBe(5);
    expect(tokens).not.toContain('As');
    expect(tokens).not.toContain('Ah');
  });

  it('cardImageSrc maps 10 to the 0 filename convention', () => {
    expect(cardImageSrc('10s')).toBe('/cards/S/0S.png');
    expect(cardImageSrc('As')).toBe('/cards/S/AS.png');
    expect(cardImageSrc('Td')).toBe('/cards/D/0D.png');
  });
});
