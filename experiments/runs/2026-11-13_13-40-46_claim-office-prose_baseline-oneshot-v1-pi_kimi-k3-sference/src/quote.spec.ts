import { describe, expect, it } from 'vitest';
import { quotePremium } from './quote.js';
import type { Customer } from './types.js';

const newCustomer: Customer = { yearsWithMHPCO: 0 };
const loyalCustomer: Customer = { yearsWithMHPCO: 5 };

describe('quotePremium', () => {
  it('quotes a plain sword for a first-time customer', () => {
    // base 100, +10% first insurance = 110, +5 fee = 115
    expect(
      quotePremium(newCustomer, [{ type: 'sword', enchantment: 3, cursed: false }], 0),
    ).toBe(115);
  });

  it('applies the cursed surcharge of 50%', () => {
    // base 100 * 1.5 = 150, * 1.1 = 165, +5 = 170
    expect(
      quotePremium(newCustomer, [{ type: 'sword', cursed: true }], 0),
    ).toBe(170);
  });

  it('applies the 30% surcharge for enchantment level >= 5', () => {
    // base 100 * 1.3 = 130, * 1.1 = 143, +5 = 148
    expect(
      quotePremium(newCustomer, [{ type: 'sword', enchantment: 5 }], 0),
    ).toBe(148);
  });

  it('does not surcharge enchantment level 4', () => {
    // base 100, * 1.1 = 110, +5 = 115
    expect(
      quotePremium(newCustomer, [{ type: 'sword', enchantment: 4 }], 0),
    ).toBe(115);
  });

  it('stacks cursed and high enchantment surcharges', () => {
    // base 100 * 1.8 = 180, * 1.1 = 198, +5 = 203
    expect(
      quotePremium(newCustomer, [{ type: 'sword', enchantment: 7, cursed: true }], 0),
    ).toBe(203);
  });

  it('grants a 20% loyalty discount for >= 2 years of business', () => {
    // base 100, * 1.1 * 0.8 = 88, +5 = 93
    expect(
      quotePremium(loyalCustomer, [{ type: 'sword' }], 0),
    ).toBe(93);
  });

  it('grants loyalty exactly at 2 years', () => {
    expect(
      quotePremium({ yearsWithMHPCO: 2 }, [{ type: 'sword' }], 0),
    ).toBe(93);
  });

  it('gives a 15% discount on contracts after the first', () => {
    // base 100, * 0.85 = 85, +5 = 90
    expect(
      quotePremium(newCustomer, [{ type: 'sword' }], 1),
    ).toBe(90);
  });

  it('combines loyalty and repeat-contract discounts', () => {
    // base 100, * 0.8 * 0.85 = 68, +5 = 73
    expect(
      quotePremium(loyalCustomer, [{ type: 'sword' }], 2),
    ).toBe(73);
  });

  it('rounds fractional amounts up in MHPCO favor', () => {
    // 3 cursed runes: block 60 * 1.5 = 90, * 1.1 = 99, +5 = 104
    expect(
      quotePremium(newCustomer, [
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
      ], 0),
    ).toBe(104);
    // amulet enchanted 5, loyal: 60 * 1.3 = 78, * 1.1 * 0.8 = 68.64 -> 69, +5 = 74
    expect(
      quotePremium(loyalCustomer, [{ type: 'amulet', enchantment: 5 }], 0),
    ).toBe(74);
  });

  it('offers a block of 3 alike components at 60 G', () => {
    // block 60, * 1.1 = 66, +5 = 71
    expect(
      quotePremium(newCustomer, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
      ], 0),
    ).toBe(71);
  });

  it('does not mix component types in a block', () => {
    // 2 runes + 1 moonstone = 3 * 25 = 75, * 1.1 = 82.5 -> 83, +5 = 88
    expect(
      quotePremium(newCustomer, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'moonstone' },
      ], 0),
    ).toBe(88);
  });

  it('handles 4 alike components as block + single', () => {
    // 60 + 25 = 85, * 1.1 = 93.5 -> 94, +5 = 99
    expect(
      quotePremium(newCustomer, [
        { type: 'moonstone' },
        { type: 'moonstone' },
        { type: 'moonstone' },
        { type: 'moonstone' },
      ], 0),
    ).toBe(99);
  });

  it('surcharges a block by its highest-risk component', () => {
    // 2 plain runes + 1 cursed rune: block 60 * 1.5 = 90, * 1.1 = 99, +5 = 104
    expect(
      quotePremium(newCustomer, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune', cursed: true },
      ], 0),
    ).toBe(104);
  });

  it('quotes each main item type from the price list', () => {
    // amulet 60, staff 80, potion 40 -> 180, * 1.1 = 198, +5 = 203
    expect(
      quotePremium(newCustomer, [
        { type: 'amulet' },
        { type: 'staff' },
        { type: 'potion' },
      ], 0),
    ).toBe(203);
  });

  it('always adds the 5 G processing fee', () => {
    // loyal repeat customer, single potion: 40 * 0.8 * 0.85 = 27.2 -> 28, +5 = 33
    expect(
      quotePremium(loyalCustomer, [{ type: 'potion' }], 3),
    ).toBe(33);
  });
});
