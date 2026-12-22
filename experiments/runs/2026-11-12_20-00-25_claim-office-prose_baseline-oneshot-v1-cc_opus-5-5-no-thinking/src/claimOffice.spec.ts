import { describe, expect, it } from 'vitest';
import { runScenario, type Item, type Step } from './claimOffice.js';

const sword: Item = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };
const amulet: Item = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
const rune: Item = { type: 'rune' };

const run = (years: number, steps: Step[]) => runScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const quote = (items: Item[]): Step => ({ op: 'quote', items });
const claim = (policy: number, damages: { itemType: string; amount: number }[]): Step => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages },
});

describe('quote', () => {
  it('charges base premium plus initial assessment and fee for a new customer', () => {
    expect(run(0, [quote([sword])])).toEqual([{ premium: 115 }]);
  });

  it('applies no initial assessment for an existing customer below loyalty threshold', () => {
    expect(run(1, [quote([sword])])).toEqual([{ premium: 105 }]);
  });

  it('applies loyalty discount for long-standing customers', () => {
    expect(run(5, [quote([amulet])])).toEqual([{ premium: 53 }]);
  });

  it('adds cursed and enchantment surcharges', () => {
    expect(run(1, [quote([{ type: 'sword', cursed: true }])])).toEqual([{ premium: 155 }]);
    expect(run(1, [quote([{ type: 'sword', enchantment: 5 }])])).toEqual([{ premium: 135 }]);
    expect(run(1, [quote([{ type: 'sword', enchantment: 5, cursed: true }])])).toEqual([{ premium: 200 }]);
  });

  it('prices components individually and in blocks of three alike', () => {
    expect(run(1, [quote([rune, rune])])).toEqual([{ premium: 55 }]);
    expect(run(1, [quote([rune, rune, rune])])).toEqual([{ premium: 65 }]);
    expect(run(1, [quote([rune, rune, rune, rune])])).toEqual([{ premium: 90 }]);
    expect(run(1, [quote([rune, rune, { type: 'moonstone' }])])).toEqual([{ premium: 80 }]);
  });

  it('gives a follow-up discount on subsequent contracts', () => {
    expect(run(0, [quote([sword]), quote([sword])])).toEqual([{ premium: 115 }, { premium: 90 }]);
  });

  it('rounds premiums up', () => {
    expect(run(2, [quote([{ type: 'potion', enchantment: 6 }])])).toEqual([{ premium: 47 }]); // 41.6 + 5
  });
});

describe('claim', () => {
  it('applies the deductible and tracks the cap', () => {
    expect(run(5, [quote([amulet]), claim(0, [{ itemType: 'amulet', amount: 200 }]), claim(0, [{ itemType: 'amulet', amount: 250 }])])).toEqual([
      { premium: 53 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('pays nothing for damage below the deductible', () => {
    expect(run(1, [quote([sword]), claim(0, [{ itemType: 'sword', amount: 80 }])])[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('caps payouts at twice the insurance sum', () => {
    const results = run(1, [quote([sword]), claim(0, [{ itemType: 'sword', amount: 1500 }]), claim(0, [{ itemType: 'sword', amount: 1500 }])]);
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it('reimburses highly enchanted items at 50 %, dragon material fully', () => {
    const results = run(1, [
      quote([{ type: 'staff', enchantment: 9 }, { type: 'sword', material: 'dragon bone', enchantment: 9 }]),
      claim(0, [{ itemType: 'staff', amount: 301 }]),
      claim(0, [{ itemType: 'sword', amount: 500 }]),
    ]);
    expect(results.slice(1)).toEqual([
      { payout: 50, remainingCap: 3550 },
      { payout: 400, remainingCap: 3150 },
    ]);
  });
});
