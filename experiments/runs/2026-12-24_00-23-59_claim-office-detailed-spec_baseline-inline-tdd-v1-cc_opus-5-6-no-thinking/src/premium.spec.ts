import { describe, expect, it } from 'vitest';
import { calculatePremium } from './premium.js';
import type { Item } from './catalog.js';

const quote = (items: Item[], yearsWithMHPCO = 0, isFollowUp = false) =>
  calculatePremium(items, { yearsWithMHPCO, isFollowUp });
const times = (count: number, type: string): Item[] => Array.from({ length: count }, () => ({ type }));

describe('premium: base prices', () => {
  it('charges only the processing fee for an empty quote', () => {
    expect(quote([])).toBe(5);
  });

  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 27.5 + 5, rounded up
    ['moonstone', 33],
  ])('charges base premium, 10%% initial assessment and fee for a %s', (type, premium) => {
    expect(quote([{ type }])).toBe(premium);
  });

  it.each(['broomstick', 'constructor'])('rejects the unknown item type %s', (type) => {
    expect(() => quote([{ type }])).toThrow(/unknown item type/i);
  });
});

describe('premium: building blocks', () => {
  it.each([
    [2, 60], // 50 -> 55 + 5
    [3, 71], // block 60 -> 66 + 5
    [4, 115], // 100 -> 110 + 5
    [6, 170], // 150 -> 165 + 5, never split into blocks
  ])('charges %i runes a premium of %i', (count, premium) => {
    expect(quote(times(count, 'rune'))).toBe(premium);
  });

  it('does not mix runes and moonstones in a block', () => {
    expect(quote([...times(2, 'rune'), { type: 'moonstone' }])).toBe(88); // 75 -> 82.5 + 5
  });

  it('assesses each component type on its own', () => {
    expect(quote([...times(3, 'rune'), ...times(3, 'moonstone')])).toBe(137); // 120 -> 132 + 5
    expect(quote([...times(3, 'rune'), ...times(4, 'moonstone')])).toBe(181); // 160 -> 176 + 5
  });

  it('gives no block price to main items', () => {
    expect(quote(times(3, 'sword'))).toBe(335);
  });
});

describe('premium: item surcharges', () => {
  it.each<[string, Item, number]>([
    ['cursed', { type: 'sword', cursed: true }, 165],
    ['explicitly not cursed', { type: 'sword', cursed: false }, 115],
    ['enchantment 4', { type: 'sword', enchantment: 4 }, 115],
    ['enchantment 5', { type: 'sword', enchantment: 5 }, 145],
    ['cursed and enchantment 5', { type: 'sword', cursed: true, enchantment: 5 }, 195],
  ])('%s', (_name, item, premium) => {
    expect(quote([item])).toBe(premium);
  });

  it('surcharges only the affected item', () => {
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231); // 160 + 50 + 16 + 5
  });

  it("surcharges a component in a block on the component's own base premium", () => {
    // 60 + 12.5 + 6 + 5 = 83.5
    expect(quote([...times(2, 'rune'), { type: 'rune', cursed: true }])).toBe(84);
  });
});

describe('premium: policy-wide modifiers', () => {
  const sword = [{ type: 'sword' }];

  it.each([
    [1, false, 115],
    [2, false, 95],
    [1, true, 100],
    [2, true, 80],
  ])('%i years with MHPCO, follow-up %s', (years, isFollowUp, premium) => {
    expect(quote(sword, years, isFollowUp)).toBe(premium);
  });

  it('never compounds modifiers with item surcharges', () => {
    // 100 + 50 + 30 + 10 - 20 - 15 + 5
    expect(quote([{ type: 'sword', cursed: true, enchantment: 7 }], 5, true)).toBe(160);
  });

  it('rounds only the final premium, upwards', () => {
    // 25 * 0.75 + 5 = 23.75
    expect(quote([{ type: 'rune' }], 2, true)).toBe(24);
    // two half-G surcharges add up to a whole: 50 + 2 * 12.5 + 5 + 5
    expect(quote([{ type: 'rune', cursed: true }, { type: 'rune', cursed: true }])).toBe(85);
  });

  it('charges only the fee for an empty quote even with discounts', () => {
    expect(quote([], 5, true)).toBe(5);
  });
});
