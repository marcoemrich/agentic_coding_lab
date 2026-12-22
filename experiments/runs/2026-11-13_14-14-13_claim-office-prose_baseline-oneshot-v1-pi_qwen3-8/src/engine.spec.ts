import { describe, expect, it } from 'vitest';
import { runScenario, insuranceSumFor } from './engine.js';
import type { Scenario } from './domain.js';

describe('insurance sum', () => {
  it('sums the insured values of main items and components', () => {
    expect(
      insuranceSumFor([
        { type: 'sword' },
        { type: 'rune' },
        { type: 'moonstone' },
        { type: 'rune' },
      ]),
    ).toBe(1000 + 250 + 250 + 250);
  });
});

describe('scenario processing', () => {
  it('processes the quote-only schema example', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    };
    expect(runScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it('processes the quote-then-claims schema example', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    };
    // premium: 60 * 0.8 * 1.1 = 52.8 -> 53, plus 5 -> 58
    // claim 1: 200 - 100 = 100, cap 1200 -> remaining 1100
    // claim 2: 250 - 100 = 150, remaining 950
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('counts contracts across quote steps', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [{ premium: 115 }, { premium: 90 }],
    });
  });

  it('keeps policies of different quote steps separate', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver' }] }, // cap 1200
        { op: 'quote', items: [{ type: 'potion', material: 'glass' }] }, // cap 800
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'breakage', damages: [{ itemType: 'potion', amount: 400 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 400 }] },
        },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 71 }, // 60 * 1.1 = 66 + 5
        { premium: 39 }, // second contract: 40 * 0.85 = 34 + 5
        { payout: 300, remainingCap: 500 },
        { payout: 300, remainingCap: 900 },
      ],
    });
  });

  it('caps claims at twice the insurance sum of the policy', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel' }] }, // cap 2000
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'dragon attack', damages: [{ itemType: 'sword', amount: 2500 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'flood', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 93 }, // 100 * 0.8 * 1.1 = 88 + 5
        { payout: 2000, remainingCap: 0 },
        { payout: 0, remainingCap: 0 },
      ],
    });
  });

  it('applies the enchantment rule based on the insured item', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'staff', material: 'oak', enchantment: 8 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'staff', amount: 300 }] },
        },
      ],
    };
    // 80 * 1.3 * 1.1 = 114.4 -> 115 + 5 = 120
    // 300 * 0.5 - 100 = 50
    expect(runScenario(scenario)).toEqual({
      results: [{ premium: 120 }, { payout: 50, remainingCap: 1550 }],
    });
  });

  it('reimburses dragon material damage fully', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'dragon', enchantment: 9 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'duel', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };
    // premium: 100 * 1.3 * 1.1 = 143 + 5 = 148
    // payout: 500 - 100 = 400
    expect(runScenario(scenario)).toEqual({
      results: [{ premium: 148 }, { payout: 400, remainingCap: 1600 }],
    });
  });

  it('rejects claims against unknown policies', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 100 }] },
        },
      ],
    };
    expect(() => runScenario(scenario)).toThrow(/No policy at step index 0/);
  });
});
