import { describe, expect, it } from 'vitest';
import { computeQuote } from './quote.js';
import { Item } from './types.js';

const newCustomer = { yearsWithMHPCO: 0 };
const loyalCustomer = { yearsWithMHPCO: 5 };

const plain = (type: string): Item => ({ type, material: 'steel', enchantment: 0, cursed: false });

describe('base premiums and insurance sums', () => {
  it('prices a sword at 1000 G / 100 G', () => {
    // 100 * 1.1 + 5 = 115
    const q = computeQuote([plain('sword')], newCustomer, 0);
    expect(q.insuranceSum).toBe(1000);
    expect(q.premium).toBe(115);
  });

  it('prices an amulet at 600 G / 60 G', () => {
    // 60 * 1.1 + 5 = 71
    const q = computeQuote([plain('amulet')], newCustomer, 0);
    expect(q.insuranceSum).toBe(600);
    expect(q.premium).toBe(71);
  });

  it('prices a staff at 800 G / 80 G', () => {
    // 80 * 1.1 + 5 = 93
    const q = computeQuote([plain('staff')], newCustomer, 0);
    expect(q.insuranceSum).toBe(800);
    expect(q.premium).toBe(93);
  });

  it('prices a potion at 400 G / 40 G', () => {
    // 40 * 1.1 + 5 = 49
    const q = computeQuote([plain('potion')], newCustomer, 0);
    expect(q.insuranceSum).toBe(400);
    expect(q.premium).toBe(49);
  });

  it('sums several main items', () => {
    // (100 + 60) * 1.1 + 5 = 181
    const q = computeQuote([plain('sword'), plain('amulet')], newCustomer, 0);
    expect(q.insuranceSum).toBe(1600);
    expect(q.premium).toBe(181);
  });
});

describe('components and building blocks', () => {
  it('prices a single component at 250 G / 25 G', () => {
    // (25 + 5) * 1.1 = 33
    const q = computeQuote([plain('rune')], newCustomer, 0);
    expect(q.insuranceSum).toBe(250);
    expect(q.premium).toBe(33);
  });

  it('offers a block of 3 alike components for 60 G', () => {
    // 60 * 1.1 + 5 = 71 (instead of 3 x 25 = 75)
    const q = computeQuote([plain('rune'), plain('rune'), plain('rune')], newCustomer, 0);
    expect(q.insuranceSum).toBe(750);
    expect(q.premium).toBe(71);
  });

  it('combines a block with leftover singles', () => {
    // 4 runes: 60 + 25 = 85; 85 * 1.1 + 5 = 98.5 -> 99
    const items = [plain('rune'), plain('rune'), plain('rune'), plain('rune')];
    const q = computeQuote(items, newCustomer, 0);
    expect(q.insuranceSum).toBe(1000);
    expect(q.premium).toBe(99);
  });

  it('only bundles alike components', () => {
    // 2 runes + 1 moonstone: 25 + 25 + 25 = 75; 75 * 1.1 + 5 = 87.5 -> 88
    const items = [plain('rune'), plain('rune'), plain('moonstone')];
    const q = computeQuote(items, newCustomer, 0);
    expect(q.insuranceSum).toBe(750);
    expect(q.premium).toBe(88);
  });

  it('bundles different component kinds independently', () => {
    // 3 runes (60) + 3 moonstones (60) = 120; 120 * 1.1 + 5 = 137
    const items = [
      plain('rune'), plain('rune'), plain('rune'),
      plain('moonstone'), plain('moonstone'), plain('moonstone'),
    ];
    const q = computeQuote(items, newCustomer, 0);
    expect(q.insuranceSum).toBe(1500);
    expect(q.premium).toBe(137);
  });
});

describe('risk surcharges', () => {
  it('adds 50 % for a cursed item', () => {
    // 100 * 1.5 = 150; 150 * 1.1 + 5 = 170
    const q = computeQuote([{ ...plain('sword'), cursed: true }], newCustomer, 0);
    expect(q.premium).toBe(170);
  });

  it('adds 30 % for an item with enchantment >= 5', () => {
    // 100 * 1.3 = 130; 130 * 1.1 + 5 = 148
    const q = computeQuote([{ ...plain('sword'), enchantment: 5 }], newCustomer, 0);
    expect(q.premium).toBe(148);
  });

  it('does not surcharge enchantment below 5', () => {
    const q = computeQuote([{ ...plain('sword'), enchantment: 4 }], newCustomer, 0);
    expect(q.premium).toBe(115);
  });

  it('stacks cursed and enchantment surcharges', () => {
    // 100 * 1.8 = 180; 180 * 1.1 + 5 = 203
    const q = computeQuote([{ ...plain('sword'), cursed: true, enchantment: 7 }], newCustomer, 0);
    expect(q.premium).toBe(203);
  });

  it('applies the surcharge once even with several risky items', () => {
    // (100 + 80) * 1.5 = 270; 270 * 1.1 + 5 = 302
    const items = [
      { ...plain('sword'), cursed: true },
      { ...plain('staff'), cursed: true },
    ];
    const q = computeQuote(items, newCustomer, 0);
    expect(q.premium).toBe(302);
  });
});

describe('loyalty discount', () => {
  it('grants 20 % to customers with >= 2 years', () => {
    // 100 * 0.8 = 80; 80 * 1.1 + 5 = 93
    const q = computeQuote([plain('sword')], { yearsWithMHPCO: 2 }, 0);
    expect(q.premium).toBe(93);
  });

  it('grants nothing below 2 years', () => {
    const q = computeQuote([plain('sword')], { yearsWithMHPCO: 1 }, 0);
    expect(q.premium).toBe(115);
  });
});

describe('contract sequence modifiers', () => {
  it('adds 10 % to the first insurance', () => {
    // 100 * 1.1 + 5 = 115
    const q = computeQuote([plain('sword')], newCustomer, 0);
    expect(q.premium).toBe(115);
  });

  it('grants 15 % discount on later contracts', () => {
    // 100 * 0.85 + 5 = 90
    const q = computeQuote([plain('sword')], newCustomer, 1);
    expect(q.premium).toBe(90);
  });

  it('combines loyalty and repeat discount', () => {
    // 100 * 0.8 = 80; 80 * 0.85 + 5 = 73
    const q = computeQuote([plain('sword')], loyalCustomer, 2);
    expect(q.premium).toBe(73);
  });

  it('combines loyalty and first-insurance surcharge', () => {
    // 100 * 0.8 = 80; 80 * 1.1 + 5 = 93
    const q = computeQuote([plain('sword')], loyalCustomer, 0);
    expect(q.premium).toBe(93);
  });
});

describe('processing fee and rounding', () => {
  it('rounds fractional premiums up in the office favor', () => {
    // 85 * 1.1 + 5 = 98.5 -> 99, not 98
    const items = [plain('rune'), plain('rune'), plain('rune'), plain('rune')];
    expect(computeQuote(items, newCustomer, 0).premium).toBe(99);
  });

  it('keeps exact amounts unchanged', () => {
    // 100 * 1.1 + 5 = 115 exactly
    expect(computeQuote([plain('sword')], newCustomer, 0).premium).toBe(115);
  });
});
