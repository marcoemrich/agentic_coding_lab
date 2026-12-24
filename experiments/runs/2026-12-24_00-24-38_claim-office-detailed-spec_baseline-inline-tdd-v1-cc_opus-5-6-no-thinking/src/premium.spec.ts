import { describe, expect, it } from 'vitest';
import { calculatePremium } from './premium';

const newcomer = { yearsWithMHPCO: 0, isFollowUp: false };

describe('calculatePremium: base premiums', () => {
  it('charges only the processing fee for an empty quote', () => {
    expect(calculatePremium([], newcomer)).toBe(5);
  });

  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 25 + 2.5 + 5 = 32.5, rounded up
    ['moonstone', 33],
  ])('charges a single %s its base premium, 10%% assessment and the fee', (type, premium) => {
    expect(calculatePremium([{ type }], newcomer)).toBe(premium);
  });
});

const times = (count: number, type: string) => Array.from({ length: count }, () => ({ type }));

describe('calculatePremium: building blocks', () => {
  it.each([
    ['two runes individually', times(2, 'rune'), 60], // 50 + 5 + 5
    ['exactly three runes as a block', times(3, 'rune'), 71], // 60 + 6 + 5
    ['four runes individually', times(4, 'rune'), 115], // 100 + 10 + 5
    ['six runes individually', times(6, 'rune'), 170], // 150 + 15 + 5
    ['mixed components individually', [...times(2, 'rune'), ...times(1, 'moonstone')], 88], // 82.5 + 5
    ['one block per type', [...times(3, 'rune'), ...times(3, 'moonstone')], 137], // 132 + 5
    ['a block next to another group', [...times(3, 'rune'), ...times(4, 'moonstone')], 181], // 176 + 5
    ['three swords without any block price', times(3, 'sword'), 335], // 330 + 5
  ])('charges %s', (_name, items, premium) => {
    expect(calculatePremium(items, newcomer)).toBe(premium);
  });
});

describe('calculatePremium: item surcharges', () => {
  it.each([
    ['cursed adds 50 %', { cursed: true }, 165],
    ['explicitly not cursed adds nothing', { cursed: false }, 115],
    ['enchantment 5 adds 30 %', { enchantment: 5 }, 145],
    ['enchantment 4 adds nothing', { enchantment: 4 }, 115],
    ['both conditions add both surcharges', { cursed: true, enchantment: 7 }, 195],
  ])('%s', (_name, properties, premium) => {
    expect(calculatePremium([{ type: 'sword', ...properties }], newcomer)).toBe(premium);
  });

  it('only applies to the affected item', () => {
    const items = [{ type: 'sword' }, { type: 'potion', cursed: true }];
    expect(calculatePremium(items, newcomer)).toBe(179); // 140 + 20 + 14 + 5
  });

  it('uses the individual base premium of a component inside a block', () => {
    const items = [{ type: 'rune', cursed: true }, ...times(2, 'rune')];
    expect(calculatePremium(items, newcomer)).toBe(84); // 60 + 12.5 + 6 + 5 = 83.5
  });
});

describe('calculatePremium: policy-wide modifiers', () => {
  it.each([
    ['no loyalty discount after 1 year', 1, false, 115],
    ['20 % loyalty discount from 2 years', 2, false, 95],
    ['15 % follow-up discount', 0, true, 100],
    ['all modifiers added, not compounded', 2, true, 80],
  ])('%s', (_name, yearsWithMHPCO, isFollowUp, premium) => {
    expect(calculatePremium([{ type: 'sword' }], { yearsWithMHPCO, isFollowUp })).toBe(premium);
  });

  it('ignores item surcharges when computing the modifiers', () => {
    const items = [{ type: 'sword', cursed: true, enchantment: 5 }];
    // 100 + 50 + 30 + 10 - 20 - 15 + 5
    expect(calculatePremium(items, { yearsWithMHPCO: 5, isFollowUp: true })).toBe(160);
  });

  it('only charges the fee for an empty quote with discounts', () => {
    expect(calculatePremium([], { yearsWithMHPCO: 5, isFollowUp: true })).toBe(5);
  });
});
