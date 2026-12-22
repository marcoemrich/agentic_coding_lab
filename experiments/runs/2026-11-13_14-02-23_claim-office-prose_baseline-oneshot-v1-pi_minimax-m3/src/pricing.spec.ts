import { describe, expect, it } from 'vitest';
import {
  basePremiums,
  buildPolicy,
  insuredValueOf,
  isComponent,
  priceEntryFor,
  riskFactor,
} from './pricing.js';

describe('price list', () => {
  it('knows the main items', () => {
    expect(priceEntryFor('sword')).toEqual({ insuredValue: 1000, basePremium: 100 });
    expect(priceEntryFor('amulet')).toEqual({ insuredValue: 600, basePremium: 60 });
    expect(priceEntryFor('staff')).toEqual({ insuredValue: 800, basePremium: 80 });
    expect(priceEntryFor('potion')).toEqual({ insuredValue: 400, basePremium: 40 });
  });

  it('knows the components', () => {
    expect(priceEntryFor('rune')).toEqual({ insuredValue: 250, basePremium: 25 });
    expect(priceEntryFor('moonstone')).toEqual({ insuredValue: 250, basePremium: 25 });
    expect(insuredValueOf('moonstone')).toBe(250);
    expect(isComponent('rune')).toBe(true);
    expect(isComponent('moonstone')).toBe(true);
    expect(isComponent('sword')).toBe(false);
  });
});

describe('base premiums', () => {
  it('uses the plain price list for main items', () => {
    const items = [
      { type: 'sword' },
      { type: 'amulet' },
      { type: 'staff' },
      { type: 'potion' },
    ];
    expect(basePremiums(items)).toEqual([100, 60, 80, 40]);
  });

  it('prices a single component at 25 G', () => {
    expect(basePremiums([{ type: 'rune' }])).toEqual([25]);
    expect(basePremiums([{ type: 'moonstone' }])).toEqual([25]);
  });

  it('bundles three alike components into a building block of 60 G', () => {
    expect(basePremiums([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toEqual([20, 20, 20]);
  });

  it('keeps the leftover component at the single price', () => {
    const items = [
      { type: 'rune' },
      { type: 'rune' },
      { type: 'rune' },
      { type: 'rune' },
    ];
    expect(basePremiums(items)).toEqual([20, 20, 20, 25]);
  });

  it('bundles every full block of alike components', () => {
    const items = Array.from({ length: 6 }, () => ({ type: 'moonstone' }));
    expect(basePremiums(items)).toEqual([20, 20, 20, 20, 20, 20]);
  });

  it('bundles components of different types separately', () => {
    const items = [{ type: 'rune' }, { type: 'moonstone' }, { type: 'rune' }];
    expect(basePremiums(items)).toEqual([25, 25, 25]);
  });
});

describe('risk factor', () => {
  it('is neutral for ordinary items', () => {
    expect(riskFactor({ type: 'sword', enchantment: 3, cursed: false })).toBe(1);
  });

  it('surcharges cursed items by 50 %', () => {
    expect(riskFactor({ type: 'sword', cursed: true })).toBe(1.5);
  });

  it('surcharges highly enchanted items by 30 %', () => {
    expect(riskFactor({ type: 'sword', enchantment: 5 })).toBe(1.3);
    expect(riskFactor({ type: 'sword', enchantment: 4 })).toBe(1);
  });
});

describe('policy building', () => {
  it('sums the insured values and caps the payout at twice the sum', () => {
    const policy = buildPolicy([{ type: 'sword' }, { type: 'amulet' }]);
    expect(policy.insuranceSum).toBe(1600);
    expect(policy.cap).toBe(3200);
    expect(policy.paid).toBe(0);
  });

  it('remembers the item attributes', () => {
    const policy = buildPolicy([
      { type: 'sword', material: 'dragonbone', enchantment: 9, cursed: true },
    ]);
    expect(policy.items[0]).toEqual({
      type: 'sword',
      basePremium: 100,
      insuredValue: 1000,
      material: 'dragonbone',
      enchantment: 9,
      cursed: true,
    });
  });
});
