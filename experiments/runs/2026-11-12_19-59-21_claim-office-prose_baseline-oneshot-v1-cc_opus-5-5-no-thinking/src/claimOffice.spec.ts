import { describe, it, expect } from 'vitest';
import { runScenario, quotePremium, itemsPremium, Policy } from './claimOffice.js';

const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };

describe('quote', () => {
  it('new customer, first contract: base + 10% + fee', () => {
    expect(quotePremium([sword], { yearsWithMHPCO: 0 }, 0)).toBe(115);
  });
  it('applies cursed and enchantment surcharges', () => {
    expect(itemsPremium([{ type: 'sword', cursed: true, enchantment: 5 }])).toBeCloseTo(180);
  });
  it('applies loyalty discount for long-standing customers', () => {
    expect(quotePremium([{ type: 'amulet' }], { yearsWithMHPCO: 5 }, 0)).toBe(53);
  });
  it('applies follow-up contract discount', () => {
    expect(quotePremium([sword], { yearsWithMHPCO: 1 }, 1)).toBe(90);
  });
  it('prices blocks of 3 alike components at 60', () => {
    const rune = { type: 'rune' };
    expect(itemsPremium([rune, rune, rune, rune])).toBe(85);
    expect(itemsPremium([rune, rune, { type: 'moonstone' }])).toBe(75);
  });
  it('rounds up in the MHPCO favor', () => {
    expect(quotePremium([{ type: 'potion', cursed: true }], { yearsWithMHPCO: 3 }, 1)).toBe(46);
  });
});

describe('claim', () => {
  it('subtracts the deductible and tracks the cap', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    expect(policy.claim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] })).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });
  it('caps total payout at twice the insurance sum', () => {
    const policy = new Policy([{ type: 'potion' }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'potion', amount: 700 }] }).payout).toBe(600);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'potion', amount: 700 }] })).toEqual({
      payout: 200,
      remainingCap: 0,
    });
  });
  it('reimburses 50% for enchantment >= 8, fully for dragon material', () => {
    const p = new Policy([{ type: 'staff', enchantment: 9 }, { type: 'sword', material: 'dragon', enchantment: 9 }]);
    expect(p.claim({ cause: 'x', damages: [{ itemType: 'staff', amount: 401 }] }).payout).toBe(100);
    expect(p.claim({ cause: 'x', damages: [{ itemType: 'sword', amount: 400 }] }).payout).toBe(300);
  });
  it('pays nothing below the deductible or for uninsured items', () => {
    const p = new Policy([sword]);
    expect(p.claim({ cause: 'x', damages: [{ itemType: 'sword', amount: 50 }] }).payout).toBe(0);
    expect(p.claim({ cause: 'x', damages: [{ itemType: 'amulet', amount: 500 }] }).payout).toBe(0);
  });
});

describe('runScenario', () => {
  it('runs schema example 2', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    });
    expect(result).toEqual({
      results: [{ premium: 53 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });
});
