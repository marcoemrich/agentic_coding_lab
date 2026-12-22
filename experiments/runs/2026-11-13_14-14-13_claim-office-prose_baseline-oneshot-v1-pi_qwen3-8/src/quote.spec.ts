import { describe, expect, it } from 'vitest';
import {
  basePremiumFor,
  customerFactor,
  itemRiskFactor,
  quotePremium,
} from './quote.js';
import type { Customer, Item } from './domain.js';

const newbie: Customer = { yearsWithMHPCO: 0 };
const veteran: Customer = { yearsWithMHPCO: 5 };

function item(type: string, extra: Partial<Item> = {}): Item {
  return { type, ...extra };
}

describe('MHPCO price list', () => {
  it('prices main items at their base premiums', () => {
    expect(basePremiumFor([item('sword')])).toBe(100);
    expect(basePremiumFor([item('amulet')])).toBe(60);
    expect(basePremiumFor([item('staff')])).toBe(80);
    expect(basePremiumFor([item('potion')])).toBe(40);
  });

  it('prices single components at 25 G', () => {
    expect(basePremiumFor([item('rune')])).toBe(25);
    expect(basePremiumFor([item('moonstone')])).toBe(25);
  });

  it('offers 3 alike components at the special base premium of 60 G', () => {
    expect(basePremiumFor([item('rune'), item('rune'), item('rune')])).toBe(60);
  });

  it('applies the building block offer per alike component type only', () => {
    // 2 runes + 1 moonstone: no trio possible -> 3 * 25
    expect(basePremiumFor([item('rune'), item('rune'), item('moonstone')])).toBe(75);
  });

  it('combines trios with leftover components', () => {
    // 4 runes -> one trio (60) + one single (25)
    expect(basePremiumFor([item('rune'), item('rune'), item('rune'), item('rune')])).toBe(85);
  });

  it('rejects unknown item types', () => {
    expect(() => basePremiumFor([item('wand')])).toThrow(/Unknown item type/);
  });
});

describe('risk surcharges', () => {
  it('adds a 50% surcharge for cursed items', () => {
    expect(itemRiskFactor(item('sword', { cursed: true }))).toBeCloseTo(1.5);
  });

  it('adds a 30% surcharge for enchantment level >= 5', () => {
    expect(itemRiskFactor(item('sword', { enchantment: 5 }))).toBeCloseTo(1.3);
  });

  it('does not surcharge enchantment level 4', () => {
    expect(itemRiskFactor(item('sword', { enchantment: 4 }))).toBe(1);
  });

  it('stacks cursed and high enchantment surcharges', () => {
    expect(itemRiskFactor(item('sword', { cursed: true, enchantment: 5 }))).toBeCloseTo(1.95);
  });
});

describe('customer modifiers', () => {
  it('adds a 10% initial assessment surcharge to the first insurance', () => {
    expect(customerFactor(newbie, 1)).toBeCloseTo(1.1);
  });

  it('grants a 20% loyalty discount to long-standing customers', () => {
    expect(customerFactor(veteran, 1)).toBeCloseTo(0.8 * 1.1);
  });

  it('does not grant the loyalty discount at 1 year of business', () => {
    expect(customerFactor({ yearsWithMHPCO: 1 }, 1)).toBeCloseTo(1.1);
  });

  it('grants a 15% discount on contracts after the first', () => {
    expect(customerFactor(newbie, 2)).toBeCloseTo(0.85);
    expect(customerFactor(newbie, 3)).toBeCloseTo(0.85);
  });

  it('combines loyalty and subsequent-contract discounts', () => {
    expect(customerFactor(veteran, 2)).toBeCloseTo(0.8 * 0.85);
  });
});

describe('quotePremium', () => {
  it('quotes a plain sword for a new customer', () => {
    // 100 * 1.1 = 110, plus 5 G processing fee
    expect(quotePremium(newbie, [item('sword', { material: 'steel', enchantment: 3 })], 1)).toBe(115);
  });

  it('quotes a cursed sword for a new customer', () => {
    // 100 * 1.5 * 1.1 = 165, plus 5
    expect(quotePremium(newbie, [item('sword', { cursed: true })], 1)).toBe(170);
  });

  it('quotes a highly enchanted staff for a new customer', () => {
    // 80 * 1.3 * 1.1 = 114.4 -> rounded up to 115, plus 5
    expect(quotePremium(newbie, [item('staff', { enchantment: 5 })], 1)).toBe(120);
  });

  it('quotes a cursed and highly enchanted sword', () => {
    // 100 * 1.5 * 1.3 * 1.1 = 214.5 -> 215, plus 5
    expect(quotePremium(newbie, [item('sword', { cursed: true, enchantment: 7 })], 1)).toBe(220);
  });

  it('quotes a trio of runes', () => {
    // 60 * 1.1 = 66, plus 5
    expect(quotePremium(newbie, [item('rune'), item('rune'), item('rune')], 1)).toBe(71);
  });

  it('quotes four runes as one trio plus one single', () => {
    // 85 * 1.1 = 93.5 -> 94, plus 5
    expect(quotePremium(newbie, [item('rune'), item('rune'), item('rune'), item('rune')], 1)).toBe(99);
  });

  it('quotes for a long-standing customer', () => {
    // 100 * 0.8 * 1.1 = 88, plus 5
    expect(quotePremium(veteran, [item('sword')], 1)).toBe(93);
  });

  it('quotes a second contract cheaper', () => {
    // 100 * 0.85 = 85, plus 5
    expect(quotePremium(newbie, [item('sword')], 2)).toBe(90);
  });

  it('quotes a second contract for a long-standing customer', () => {
    // 100 * 0.8 * 0.85 = 68, plus 5
    expect(quotePremium(veteran, [item('sword')], 2)).toBe(73);
  });

  it('always adds the 5 G processing fee', () => {
    // empty list of items: only the fee
    expect(quotePremium(newbie, [], 1)).toBe(5);
  });

  it('sums several items', () => {
    // (100 + 60) * 1.1 = 176, plus 5
    expect(quotePremium(newbie, [item('sword'), item('amulet')], 1)).toBe(181);
  });
});
