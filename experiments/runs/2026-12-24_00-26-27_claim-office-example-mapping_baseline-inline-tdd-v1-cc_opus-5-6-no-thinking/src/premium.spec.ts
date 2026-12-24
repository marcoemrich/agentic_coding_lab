import { describe, expect, it } from 'vitest';
import { basePremium, quotePremium, type Item } from './premium.js';

const many = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

describe('base premium', () => {
  it.each([['sword', 100], ['amulet', 60], ['staff', 80], ['potion', 40], ['rune', 25], ['moonstone', 25]])(
    'follows the price list for a %s', (type, expected) => {
      expect(basePremium([{ type }])).toBe(expected);
    });
});

describe('building blocks', () => {
  it.each([[2, 50], [3, 60], [4, 100], [6, 150], [7, 175]])('%i runes cost %i G', (count, expected) => {
    expect(basePremium(many('rune', count))).toBe(expected);
  });

  it('does not mix component types in a block', () => {
    expect(basePremium([...many('rune', 2), ...many('moonstone', 1)])).toBe(75);
  });

  it('prices two separate blocks', () => {
    expect(basePremium([...many('rune', 3), ...many('moonstone', 3)])).toBe(120);
  });

  it('offers no block for main items', () => {
    expect(basePremium(many('sword', 3))).toBe(300);
  });
});

describe('quoted premium', () => {
  const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };
  const sword = { type: 'sword', material: 'steel' };

  it('is only the processing fee for an empty item list', () => {
    expect(quotePremium([], newcomer)).toBe(5);
  });

  it('adds first insurance surcharge and fee', () => {
    expect(quotePremium([sword], newcomer)).toBe(115);
  });

  it('charges a newcomer 165 G for a cursed sword', () => {
    expect(quotePremium([{ ...sword, enchantment: 3, cursed: true }], newcomer)).toBe(165);
  });

  it('applies the cursed surcharge only to the cursed item', () => {
    // 160 base + 50 curse + 16 first insurance + 5 fee
    expect(quotePremium([{ ...sword, cursed: true }, { type: 'amulet' }], newcomer)).toBe(231);
  });

  it.each([[4, false, 115], [5, false, 145], [4, true, 165], [5, true, 195]])(
    'sword with enchantment %i, cursed %s costs %i G', (enchantment, cursed, expected) => {
      expect(quotePremium([{ ...sword, enchantment, cursed }], newcomer)).toBe(expected);
    });

  it.each([[1, 115], [2, 95], [3, 95]])('after %i years a sword costs %i G', (yearsWithMHPCO, expected) => {
    expect(quotePremium([sword], { yearsWithMHPCO, isFollowUp: false })).toBe(expected);
  });

  it('stacks all modifiers for a long-standing customer on a follow-up contract', () => {
    const item = { ...sword, enchantment: 7, cursed: true };
    expect(quotePremium([item], { yearsWithMHPCO: 3, isFollowUp: true })).toBe(160);
  });

  it('rounds up', () => {
    // 25 + 2.5 + 5 = 32.5
    expect(quotePremium([{ type: 'rune' }], newcomer)).toBe(33);
  });

  it('keeps intermediate fractions', () => {
    // 175 + 17.5 + 5 = 197.5
    expect(quotePremium(many('rune', 7), newcomer)).toBe(198);
  });

  it('is not inflated by floating point noise', () => {
    // 100 * 1.1 is 110.00000000000001 in floating point
    expect(quotePremium([{ type: 'amulet' }, { type: 'potion' }], newcomer)).toBe(115);
  });
});
