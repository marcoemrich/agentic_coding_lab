import { describe, expect, it } from 'vitest';
import { basePremium, quotePremium } from './premium';
import type { Item } from './types';

const items = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

describe('basePremium', () => {
  it.each([
    ['sword', 100],
    ['amulet', 60],
    ['staff', 80],
    ['potion', 40],
    ['rune', 25],
    ['moonstone', 25],
  ])('prices a single %s at %i G', (type, expected) => {
    expect(basePremium(items(type, 1))).toBe(expected);
  });

  it('is zero without items', () => {
    expect(basePremium([])).toBe(0);
  });

  it.each([
    [2, 50],
    [3, 60],
    [4, 100],
    [6, 150],
    [7, 175],
  ])('prices %i runes at %i G', (count, expected) => {
    expect(basePremium(items('rune', count))).toBe(expected);
  });

  it('does not form a block from different component types', () => {
    expect(basePremium([...items('rune', 2), ...items('moonstone', 1)])).toBe(75);
  });

  it('forms separate blocks per component type', () => {
    expect(basePremium([...items('rune', 3), ...items('moonstone', 3)])).toBe(120);
  });

  it('gives no block price for three main items', () => {
    expect(basePremium(items('sword', 3))).toBe(300);
  });

  it.each(['broomstick', 'constructor'])('rejects the unknown type %s', (type) => {
    expect(() => basePremium(items(type, 1))).toThrow(`Unknown item type: ${type}`);
  });
});

describe('quotePremium', () => {
  const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };

  it('charges only the processing fee for an empty list', () => {
    expect(quotePremium([], newcomer)).toBe(5);
  });

  it('adds first-insurance surcharge and fee', () => {
    expect(quotePremium(items('sword', 1), newcomer)).toBe(115);
  });

  it('charges a newcomer 165 G for a cursed sword', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 3, cursed: true }], newcomer)).toBe(165);
  });

  it('applies the curse surcharge to the cursed item only', () => {
    expect(quotePremium([{ type: 'sword', cursed: true }, { type: 'amulet' }], newcomer)).toBe(231);
  });

  it.each([
    [4, false, 115],
    [4, true, 165],
    [5, false, 145],
    [5, true, 195],
  ])('sword with enchantment %i, cursed %s costs %i G', (enchantment, cursed, expected) => {
    expect(quotePremium([{ type: 'sword', enchantment, cursed }], newcomer)).toBe(expected);
  });

  it.each([
    [1, 115],
    [2, 95],
  ])('customer with %i years pays %i G', (yearsWithMHPCO, expected) => {
    expect(quotePremium(items('sword', 1), { yearsWithMHPCO, isFollowUp: false })).toBe(expected);
  });

  it('stacks all modifiers on a follow-up contract', () => {
    const sword = { type: 'sword', enchantment: 7, cursed: true };
    expect(quotePremium([sword], { yearsWithMHPCO: 3, isFollowUp: true })).toBe(160);
  });

  it('rounds the premium up', () => {
    // 25 + 2.5 + 5 = 32.5
    expect(quotePremium(items('rune', 1), newcomer)).toBe(33);
  });
});
