import { describe, expect, it } from 'vitest';
import { quote } from './pricing';
import type { Customer, Item } from './types';

const newcomer: Customer = { yearsWithMHPCO: 0 };
const veteran: Customer = { yearsWithMHPCO: 5 };

const first = (customer: Customer) => ({ customer, contractIndex: 0 });
const second = (customer: Customer) => ({ customer, contractIndex: 1 });

const sword = (overrides: Partial<Item> = {}): Item => ({
  type: 'sword',
  material: 'steel',
  enchantment: 3,
  cursed: false,
  ...overrides,
});

const rune = (): Item => ({ type: 'rune' });

describe('quote: base premiums and processing fee', () => {
  it('charges the sword base premium plus the fee for a newcomer', () => {
    // 100 base + 10 % first insurance = 110, + 5 fee
    expect(quote([sword()], first(newcomer)).premium).toBe(115);
  });

  it('charges only the processing fee for an empty item list', () => {
    expect(quote([], first(newcomer)).premium).toBe(5);
  });

  it.each([
    ['amulet', 60],
    ['staff', 80],
    ['potion', 40],
  ])('uses the price-list base premium for a %s', (type, base) => {
    // base + 10 % first insurance + 5 fee
    expect(quote([{ type }], first(newcomer)).premium).toBe(Math.ceil(base * 1.1) + 5);
  });
});

describe('quote: component building blocks', () => {
  it('gives exactly three alike components the block premium', () => {
    // 60 block + 10 % + 5 fee
    expect(quote([rune(), rune(), rune()], first(newcomer)).premium).toBe(71);
  });

  it('does not give four alike components the block premium', () => {
    // 4 x 25 = 100 + 10 % + 5 fee
    expect(quote([rune(), rune(), rune(), rune()], first(newcomer)).premium).toBe(115);
  });

  it('treats runes and moonstones as different types', () => {
    // 2 x 25 + 25 = 75 + 10 % + 5 fee
    const items = [rune(), rune(), { type: 'moonstone' }];
    expect(quote(items, first(newcomer)).premium).toBe(88);
  });

  it('applies the block premium per alike group', () => {
    // two blocks: 60 + 60 = 120 + 10 % + 5 fee
    const items = [rune(), rune(), rune(), { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }];
    expect(quote(items, first(newcomer)).premium).toBe(137);
  });
});

describe('quote: item surcharges', () => {
  it('adds 50 % for a cursed item', () => {
    // 100 + 50 curse + 10 first insurance + 5 fee
    expect(quote([sword({ cursed: true })], first(newcomer)).premium).toBe(165);
  });

  it('adds 30 % at enchantment 5 and above', () => {
    // 100 + 30 + 10 + 5
    expect(quote([sword({ enchantment: 5 })], first(newcomer)).premium).toBe(145);
  });

  it('adds nothing at enchantment 4', () => {
    expect(quote([sword({ enchantment: 4 })], first(newcomer)).premium).toBe(115);
  });

  it('stacks the cursed and high-enchantment surcharges', () => {
    // 100 + 50 + 30 + 10 + 5
    expect(quote([sword({ enchantment: 7, cursed: true })], first(newcomer)).premium).toBe(195);
  });

  it('applies item surcharges only to the affected item', () => {
    // cursed sword 100 + 50, plain amulet 60; policy base 160
    // 160 + 50 + 10 % of 160 + 5
    const items = [sword({ cursed: true }), { type: 'amulet', enchantment: 2 }];
    expect(quote(items, first(newcomer)).premium).toBe(231);
  });
});

describe('quote: customer-level modifiers', () => {
  it('gives a 20 % loyalty discount from 2 years of business', () => {
    // 100 + 10 first insurance - 20 loyalty + 5
    expect(quote([sword()], first({ yearsWithMHPCO: 2 })).premium).toBe(95);
  });

  it('gives no loyalty discount below 2 years', () => {
    expect(quote([sword()], first({ yearsWithMHPCO: 1 })).premium).toBe(115);
  });

  it('gives a 15 % follow-up discount on later contracts', () => {
    // 100 + 10 - 15 + 5
    expect(quote([sword()], second(newcomer)).premium).toBe(100);
  });

  it('combines loyalty and follow-up discounts', () => {
    // 100 + 10 - 20 - 15 + 5
    expect(quote([sword()], second(veteran)).premium).toBe(80);
  });

  it('keeps the first-insurance surcharge on follow-up contracts', () => {
    // cursed sword: 100 + 50 + 30 - 20 - 15 + 10 + 5
    const items = [sword({ enchantment: 7, cursed: true })];
    expect(quote(items, second({ yearsWithMHPCO: 3 })).premium).toBe(160);
  });
});

describe('quote: rounding in the MHPCO favour', () => {
  it('rounds a fractional premium up', () => {
    // 3 runes: 60 base + 6 first insurance = 66, + 5 fee -> integral; use 2 runes
    // 2 runes: 50 + 5 = 55 + 5 fee = 60; pick a case that is fractional:
    // 4 runes: 100 + 10 = 110 + 5 = 115; use components with surcharge-free odd base
    // 1 rune: 25 + 2.5 = 27.5 + 5 = 32.5 -> 33
    expect(quote([rune()], first(newcomer)).premium).toBe(33);
  });
});
