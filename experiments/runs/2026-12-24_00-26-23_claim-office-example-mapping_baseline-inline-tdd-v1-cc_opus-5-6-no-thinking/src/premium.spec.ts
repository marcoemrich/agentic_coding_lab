import { describe, expect, it } from 'vitest';
import { basePremium, quotePremium } from './premium';

const items = (count: number, type: string) => Array.from({ length: count }, () => ({ type }));

describe('base premium', () => {
  it.each([['sword', 100], ['amulet', 60], ['staff', 80], ['potion', 40], ['rune', 25], ['moonstone', 25]])(
    'charges the list price for a %s', (type, expected) => {
      expect(basePremium([{ type }])).toBe(expected);
    });

  it.each([[2, 50], [3, 60], [4, 100], [6, 150], [7, 175]])('prices %i runes at %i G', (count, expected) => {
    expect(basePremium(items(count, 'rune'))).toBe(expected);
  });

  it('does not form a block from different component types', () => {
    expect(basePremium([...items(2, 'rune'), ...items(1, 'moonstone')])).toBe(75);
  });

  it('prices two separate blocks', () => {
    expect(basePremium([...items(3, 'rune'), ...items(3, 'moonstone')])).toBe(120);
  });

  it('gives no block price for three swords', () => {
    expect(basePremium(items(3, 'sword'))).toBe(300);
  });

  it.each(['broomstick', 'toString'])('rejects the unknown type %s', (type) => {
    expect(() => basePremium([{ type }])).toThrow(/unknown item type/i);
  });
});

describe('quoted premium', () => {
  const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };
  const sword = { type: 'sword' };

  it('charges only the processing fee for an empty list', () => {
    expect(quotePremium([], newcomer)).toBe(5);
  });

  it('adds the first insurance surcharge and fee', () => {
    expect(quotePremium([sword], newcomer)).toBe(115);
  });

  it('charges a newcomer 165 G for a cursed sword', () => {
    expect(quotePremium([{ ...sword, enchantment: 3, cursed: true }], newcomer)).toBe(165);
  });

  it.each([[4, false, 115], [5, false, 145], [4, true, 165], [5, true, 195]])(
    'handles enchantment %i with cursed=%s', (enchantment, cursed, expected) => {
      expect(quotePremium([{ ...sword, enchantment, cursed }], newcomer)).toBe(expected);
    });

  it('applies the curse surcharge to the cursed item only', () => {
    // 160 base + 50 curse + 16 first insurance + 5 fee
    expect(quotePremium([{ ...sword, cursed: true }, { type: 'amulet' }], newcomer)).toBe(231);
  });

  it.each([[1, 115], [2, 95]])('after %i years charges %i G', (yearsWithMHPCO, expected) => {
    expect(quotePremium([sword], { yearsWithMHPCO, isFollowUp: false })).toBe(expected);
  });

  it('charges 160 G for a long-standing customer\'s second contract', () => {
    const customer = { yearsWithMHPCO: 3, isFollowUp: true };
    expect(quotePremium([{ ...sword, enchantment: 7, cursed: true }], customer)).toBe(160);
  });

  it('rounds up', () => {
    // 25 base + 2.5 first insurance + 5 fee = 32.5
    expect(quotePremium([{ type: 'rune' }], newcomer)).toBe(33);
  });
});
