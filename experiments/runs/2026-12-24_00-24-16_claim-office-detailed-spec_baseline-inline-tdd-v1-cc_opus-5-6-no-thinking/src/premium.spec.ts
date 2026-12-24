import { describe, expect, it } from 'vitest';
import { calculatePremium } from './premium.js';

const newCustomer = { yearsWithMHPCO: 0, hasEarlierQuote: false };
const items = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

describe('base premium', () => {
  it('charges only the processing fee for an empty quote', () => {
    expect(calculatePremium([], newCustomer)).toBe(5);
  });

  // base + 10 % initial assessment + 5 G fee
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 32.5 rounded up
    ['moonstone', 33],
  ])('quotes a single %s at %i G', (type, premium) => {
    expect(calculatePremium([{ type }], newCustomer)).toBe(premium);
  });

  it('rejects an unknown item type', () => {
    expect(() => calculatePremium([{ type: 'broom' }], newCustomer)).toThrow(/unknown item type.*broom/i);
    expect(() => calculatePremium([{ type: 'constructor' }], newCustomer)).toThrow(/unknown item type/i);
  });
});

describe('building blocks', () => {
  it.each([
    [2, 60], // 50 + 5 + 5
    [3, 71], // 60 + 6 + 5
    [4, 115], // 100 + 10 + 5
    [6, 170], // 150 + 15 + 5
  ])('prices %i runes at %i G', (count, premium) => {
    expect(calculatePremium(items('rune', count), newCustomer)).toBe(premium);
  });

  it('does not mix component types', () => {
    expect(calculatePremium([...items('rune', 2), ...items('moonstone', 1)], newCustomer)).toBe(88); // 82.5 + 5
  });

  it('assesses each component type on its own', () => {
    expect(calculatePremium([...items('rune', 3), ...items('moonstone', 3)], newCustomer)).toBe(137);
    expect(calculatePremium([...items('rune', 3), ...items('moonstone', 4)], newCustomer)).toBe(181);
  });

  it('gives no block price to main items', () => {
    expect(calculatePremium(items('sword', 3), newCustomer)).toBe(335);
  });
});

describe('item-specific surcharges', () => {
  it.each([
    ['cursed', { cursed: true }, 165],
    ['not cursed', { cursed: false }, 115],
    ['enchantment 4', { enchantment: 4 }, 115],
    ['enchantment 5', { enchantment: 5 }, 145],
    ['cursed with enchantment 5', { cursed: true, enchantment: 5 }, 195],
  ])('quotes a sword that is %s', (_label, properties, premium) => {
    expect(calculatePremium([{ type: 'sword', ...properties }], newCustomer)).toBe(premium);
  });

  it('applies only to the affected item', () => {
    expect(calculatePremium([{ type: 'sword' }, { type: 'potion', cursed: true }], newCustomer)).toBe(179);
  });

  it('takes the individual base premium of a component inside a block', () => {
    // 60 + 6 + 12.5 + 5 = 83.5
    expect(calculatePremium([{ type: 'rune', cursed: true }, ...items('rune', 2)], newCustomer)).toBe(84);
  });
});

describe('policy-wide modifiers', () => {
  it.each([
    [1, false, 115],
    [2, false, 95],
    [0, true, 100],
    [2, true, 80],
  ])('quotes a sword after %i years, earlier quote %s, at %i G', (yearsWithMHPCO, hasEarlierQuote, premium) => {
    expect(calculatePremium([{ type: 'sword' }], { yearsWithMHPCO, hasEarlierQuote })).toBe(premium);
  });

  it('ignores item surcharges when computing the modifiers', () => {
    const cursed = [{ type: 'sword', cursed: true, enchantment: 7 }];
    expect(calculatePremium(cursed, { yearsWithMHPCO: 5, hasEarlierQuote: true })).toBe(160);
  });

  it('charges only the fee for an empty quote even with discounts', () => {
    expect(calculatePremium([], { yearsWithMHPCO: 5, hasEarlierQuote: true })).toBe(5);
  });
});
