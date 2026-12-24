import { describe, expect, it } from 'vitest';
import { basePremium, quotePremium, type Item } from './premium';

const items = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

describe('base premium', () => {
  it.each([
    ['sword', 100],
    ['amulet', 60],
    ['staff', 80],
    ['potion', 40],
    ['rune', 25],
    ['moonstone', 25],
  ])('of a single %s is %i G', (type, expected) => {
    expect(basePremium([{ type }])).toBe(expected);
  });

  it.each([
    [2, 50],
    [3, 60],
    [4, 100],
    [6, 150],
    [7, 175],
  ])('of %i runes is %i G', (count, expected) => {
    expect(basePremium(items('rune', count))).toBe(expected);
  });

  it('forms no block from different component types', () => {
    expect(basePremium([...items('rune', 2), ...items('moonstone', 1)])).toBe(75);
  });

  it('forms separate blocks per component type', () => {
    expect(basePremium([...items('rune', 3), ...items('moonstone', 3)])).toBe(120);
  });

  it('offers no block for main items', () => {
    expect(basePremium(items('sword', 3))).toBe(300);
  });
});

describe('quoted premium', () => {
  const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };

  it('is only the processing fee for an empty item list', () => {
    expect(quotePremium([], newcomer)).toBe(5);
  });

  it('adds the first insurance surcharge and fee', () => {
    expect(quotePremium([{ type: 'sword' }], newcomer)).toBe(115);
  });

  it('adds the curse surcharge (newcomer with a cursed sword)', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 3, cursed: true }], newcomer)).toBe(165);
  });

  it.each([
    [4, false, 115],
    [5, false, 145],
    [4, true, 165],
    [5, true, 195],
  ])('of a sword with enchantment %i, cursed %s is %i G', (enchantment, cursed, expected) => {
    expect(quotePremium([{ type: 'sword', enchantment, cursed }], newcomer)).toBe(expected);
  });

  it('applies item surcharges to the affected item only', () => {
    // 160 base + 50 curse + 16 first insurance + 5 fee
    expect(quotePremium([{ type: 'sword', cursed: true }, { type: 'amulet' }], newcomer)).toBe(231);
  });

  it.each([
    [1, 115],
    [2, 95],
  ])('with %i years at MHPCO is %i G for a sword', (yearsWithMHPCO, expected) => {
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO, isFollowUp: false })).toBe(expected);
  });

  it("combines all modifiers on a long-standing customer's second contract", () => {
    const item = { type: 'sword', enchantment: 7, cursed: true };
    expect(quotePremium([item], { yearsWithMHPCO: 3, isFollowUp: true })).toBe(160);
  });

  it('rounds up', () => {
    // 25 + 2.5 + 5 = 32.5
    expect(quotePremium([{ type: 'rune' }], newcomer)).toBe(33);
  });

  it('does not round up on floating point noise', () => {
    for (let count = 1; count <= 200; count++) {
      expect(quotePremium(items('sword', count), newcomer)).toBe(110 * count + 5);
    }
  });
});
