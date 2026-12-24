import { describe, expect, it } from 'vitest';

import {
  cardTokens,
  categoryLabel,
  errorMessage,
  formatPercent,
  parseWasm
} from '../wasm';

describe('wasm helpers', () => {
  it('parseWasm parses JSON strings and rejects null', () => {
    expect(parseWasm<{ a: number }>(JSON.stringify({ a: 1 }))).toEqual({
      a: 1
    });
    expect(parseWasm(null)).toBeNull();
    expect(parseWasm(undefined)).toBeNull();
  });

  it('formatPercent renders two decimals', () => {
    expect(formatPercent(55.556)).toBe('55.56%');
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('categoryLabel replaces underscores', () => {
    expect(categoryLabel('straight_flush')).toBe('straight flush');
  });

  it('cardTokens splits on commas and whitespace', () => {
    expect(cardTokens('As, Kh  Qd')).toEqual(['As', 'Kh', 'Qd']);
    expect(cardTokens('  ')).toEqual([]);
  });

  it('errorMessage unwraps Error instances', () => {
    expect(errorMessage(new Error('boom'))).toBe('boom');
    expect(errorMessage('plain')).toBe('plain');
  });
});
