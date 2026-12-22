import { describe, expect, it } from 'vitest';
import { quotePremium } from './pricing.js';
import type { Customer, Item } from './types.js';

const NEWCOMER: Customer = { yearsWithMHPCO: 0 };
const VETERAN: Customer = { yearsWithMHPCO: 5 };

function premium(items: Item[], customer: Customer = NEWCOMER, contractIndex = 0): number {
  return quotePremium(items, customer, contractIndex).premium;
}

describe('base premiums', () => {
  it('prices each main item from the MHPCO price list', () => {
    expect(premium([{ type: 'sword' }])).toBe(115);
    expect(premium([{ type: 'amulet' }])).toBe(71);
    expect(premium([{ type: 'staff' }])).toBe(93);
    expect(premium([{ type: 'potion' }])).toBe(49);
  });

  it('prices a single component at 25 G base', () => {
    expect(premium([{ type: 'rune' }])).toBe(33);
    expect(premium([{ type: 'moonstone' }])).toBe(33);
  });

  it('charges only the fee for an empty item list', () => {
    expect(premium([])).toBe(5);
  });

  it('rejects unknown item types', () => {
    expect(() => premium([{ type: 'broomstick' }])).toThrow(/Unknown item type/);
  });
});

describe('component building blocks', () => {
  it('charges 2 components individually', () => {
    expect(premium([{ type: 'rune' }, { type: 'rune' }])).toBe(60);
  });

  it('applies the block premium for exactly 3 alike components', () => {
    expect(premium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(71);
  });

  it('does not extend the block to 4 alike components', () => {
    const runes = Array.from({ length: 4 }, () => ({ type: 'rune' }));
    expect(premium(runes)).toBe(115);
  });

  it('does not extend the block to 7 alike components', () => {
    const runes = Array.from({ length: 7 }, () => ({ type: 'rune' }));
    expect(premium(runes)).toBe(198);
  });

  it('treats different component types as separate groups', () => {
    expect(premium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(88);
  });

  it('applies one block per group of 3 alike components', () => {
    const items: Item[] = [
      { type: 'rune' },
      { type: 'rune' },
      { type: 'rune' },
      { type: 'moonstone' },
      { type: 'moonstone' },
      { type: 'moonstone' },
    ];
    expect(premium(items)).toBe(137);
  });
});

describe('risk surcharges', () => {
  it('adds 50 % for cursed items', () => {
    expect(premium([{ type: 'sword', cursed: true }])).toBe(165);
  });

  it('adds 30 % for enchantment level 5 and above', () => {
    expect(premium([{ type: 'sword', enchantment: 5 }])).toBe(145);
    expect(premium([{ type: 'sword', enchantment: 4 }])).toBe(115);
  });

  it('stacks curse and enchantment surcharges on the same item', () => {
    expect(premium([{ type: 'sword', enchantment: 5, cursed: true }])).toBe(195);
  });

  it('scopes item surcharges to the affected item only', () => {
    const items: Item[] = [{ type: 'sword', cursed: true }, { type: 'amulet' }];
    // 160 base + 50 curse + 16 first insurance + 5 fee
    expect(premium(items)).toBe(231);
  });
});

describe('policy-wide modifiers', () => {
  it('applies the loyalty discount from exactly 2 years', () => {
    expect(premium([{ type: 'sword' }], { yearsWithMHPCO: 2 })).toBe(95);
    expect(premium([{ type: 'sword' }], { yearsWithMHPCO: 1 })).toBe(115);
  });

  it('applies the first insurance surcharge on the first contract', () => {
    expect(premium([{ type: 'sword' }], VETERAN, 0)).toBe(95);
  });

  it('adds the follow-up discount on later contracts on top of the assessment', () => {
    // 100 base + 10 first insurance - 15 follow-up + 5 fee
    expect(premium([{ type: 'sword' }], NEWCOMER, 1)).toBe(100);
  });

  it('stacks loyalty and follow-up discounts', () => {
    // 100 base + 10 first insurance - 20 loyalty - 15 follow-up + 5 fee
    expect(premium([{ type: 'sword' }], VETERAN, 1)).toBe(80);
  });

  it('applies policy modifiers to the whole policy base premium', () => {
    const items: Item[] = [{ type: 'sword' }, { type: 'amulet' }];
    // 160 base + 16 first insurance + 5 fee
    expect(premium(items)).toBe(181);
  });
});

describe('rounding', () => {
  it('rounds fractions up in the MHPCO favour', () => {
    // 25 base + 12.5 curse + 7.5 enchantment + 2.5 first insurance + 5 fee = 52.5
    expect(premium([{ type: 'rune', enchantment: 5, cursed: true }])).toBe(53);
  });
});

describe('insurance sum', () => {
  it('sums unmodified insurance values', () => {
    const quote = quotePremium(
      [{ type: 'sword', cursed: true }, { type: 'amulet' }, { type: 'rune' }],
      NEWCOMER,
      0,
    );
    expect(quote.insuranceSum).toBe(1850);
  });

  it('keeps the full component value even for a discounted block', () => {
    const quote = quotePremium(
      [{ type: 'sword' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }],
      NEWCOMER,
      0,
    );
    expect(quote.insuranceSum).toBe(1750);
  });
});
