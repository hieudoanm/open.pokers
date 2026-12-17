import { describe, expect, it } from 'vitest';
import {
  cardTokens,
  categoryLabel,
  errorMessage,
  formatPercent,
  parseWasm
} from '../shared';

describe('shared helpers', () => {
  it('cardTokens splits on commas and whitespace', () => {
    expect(cardTokens('As, Kh   Qd')).toEqual(['As', 'Kh', 'Qd']);
    expect(cardTokens('  ')).toEqual([]);
    expect(cardTokens('As\nKh')).toEqual(['As', 'Kh']);
  });

  it('formatPercent renders two decimals', () => {
    expect(formatPercent(84.8)).toBe('84.80%');
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('categoryLabel converts snake_case to words', () => {
    expect(categoryLabel('straight_flush')).toBe('straight flush');
    expect(categoryLabel('high_card')).toBe('high card');
  });

  it('parseWasm parses JSON strings and rejects null', () => {
    expect(parseWasm<{ a: number }>(JSON.stringify({ a: 1 }))).toEqual({
      a: 1
    });
    expect(parseWasm(null)).toBeNull();
    expect(parseWasm(undefined)).toBeNull();
  });

  it('errorMessage handles Error and non-Error values', () => {
    expect(errorMessage(new Error('boom'))).toBe('boom');
    expect(errorMessage('plain')).toBe('plain');
    expect(errorMessage(42)).toBe('42');
  });
});
