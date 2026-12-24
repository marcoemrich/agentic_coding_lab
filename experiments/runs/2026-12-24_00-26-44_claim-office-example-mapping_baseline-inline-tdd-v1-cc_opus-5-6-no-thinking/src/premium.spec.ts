import { describe, expect, it } from 'vitest';
import { basePremium, quotePremium } from './premium.js';

const items = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

describe('base premium', () => {
  it.each([
    ['sword', 100],
    ['amulet', 60],
    ['staff', 80],
    ['potion', 40],
    ['rune', 25],
    ['moonstone', 25],
  ])('charges the list price for a %s', (type, expected) => {
    expect(basePremium(items(type, 1))).toBe(expected);
  });

  it.each([
    [2, 50],
    [3, 60],
    [4, 100],
    [7, 175],
  ])('charges %i runes at %i G', (count, expected) => {
    expect(basePremium(items('rune', count))).toBe(expected);
  });

  it('does not build a block from different component types', () => {
    expect(basePremium([...items('rune', 2), ...items('moonstone', 1)])).toBe(75);
  });

  it('builds separate blocks per component type', () => {
    expect(basePremium([...items('rune', 3), ...items('moonstone', 3)])).toBe(120);
  });

  it('does not apply the block price to three main items', () => {
    expect(basePremium(items('sword', 3))).toBe(300);
  });

  it.each(['broomstick', 'toString'])('rejects the unknown item type %s', (type) => {
    expect(() => basePremium(items(type, 1))).toThrow(`Unknown item type: ${type}`);
  });
});

describe('quote premium', () => {
  const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };
  const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };

  it('charges only the processing fee for an empty item list', () => {
    expect(quotePremium([], newcomer)).toBe(5);
  });

  it('adds first insurance surcharge and fee', () => {
    expect(quotePremium([sword], newcomer)).toBe(115);
  });

  it('charges a newcomer with a cursed sword 165 G', () => {
    expect(quotePremium([{ ...sword, cursed: true }], newcomer)).toBe(165);
  });

  it('applies the curse surcharge only to the cursed item', () => {
    // 160 base + 50 curse + 16 first insurance + 5 fee
    expect(quotePremium([{ ...sword, cursed: true }, { type: 'amulet' }], newcomer)).toBe(231);
  });

  it.each([
    [4, false, 115],
    [5, false, 145],
    [4, true, 165],
    [5, true, 195],
  ])('prices enchantment %i, cursed %s at %i G', (enchantment, cursed, expected) => {
    expect(quotePremium([{ ...sword, enchantment, cursed }], newcomer)).toBe(expected);
  });

  it.each([
    [1, 115],
    [2, 95],
  ])('after %i years charges %i G', (yearsWithMHPCO, expected) => {
    expect(quotePremium([sword], { yearsWithMHPCO, isFollowUp: false })).toBe(expected);
  });

  it('stacks all modifiers for a long-standing customer on a second contract', () => {
    const item = { ...sword, enchantment: 7, cursed: true };
    expect(quotePremium([item], { yearsWithMHPCO: 3, isFollowUp: true })).toBe(160);
  });

  it('rounds the final premium up', () => {
    // 25 base + 2.5 first insurance + 5 fee = 32.5
    expect(quotePremium([{ type: 'rune' }], newcomer)).toBe(33);
  });

  it('does not round up exact amounts because of floating point noise', () => {
    for (let swords = 1; swords <= 100; swords++) {
      const items = Array.from({ length: swords }, () => sword);
      expect(quotePremium(items, newcomer)).toBe(swords * 110 + 5);
    }
  });
});
