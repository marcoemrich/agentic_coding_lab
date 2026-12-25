import { describe, expect, it } from 'vitest';
import { quotePremium } from './premium.js';

const newCustomer = { yearsWithMHPCO: 0, previousContracts: 0 };
const neutralish = { yearsWithMHPCO: 0, previousContracts: 1 }; // only -15 %
const runes = (n: number) => Array.from({ length: n }, () => ({ type: 'rune' }));

describe('quotePremium', () => {
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33],
    ['moonstone', 33],
  ])('prices a first %s', (type, premium) => {
    expect(quotePremium([{ type }], newCustomer)).toBe(premium);
  });

  it('adds cursed and enchantment surcharges', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, enchantment: 5 }], newCustomer)).toBe(203);
    expect(quotePremium([{ type: 'sword', enchantment: 4 }], newCustomer)).toBe(115);
  });

  it('applies loyalty and follow-up discounts', () => {
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(95);
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 2, previousContracts: 1 })).toBe(70);
  });

  it.each([
    [2, 48],
    [3, 56],
    [4, 78],
    [6, 107],
  ])('prices %i runes', (n, premium) => {
    expect(quotePremium(runes(n), neutralish)).toBe(premium);
  });

  it('does not form a block from unlike components', () => {
    expect(quotePremium([...runes(2), { type: 'moonstone' }], neutralish)).toBe(69);
  });

  it('charges the riskiest leftover component at full price', () => {
    const items = [{ type: 'rune', cursed: true }, ...runes(3)];
    // (3 × 20 + 25 × 1.5) × 0.85 = 82.875, rounded up, plus fee
    expect(quotePremium(items, neutralish)).toBe(88);
  });

  it('rejects unknown items', () => {
    expect(() => quotePremium([{ type: 'broom' }], newCustomer)).toThrow('broom');
  });
});
