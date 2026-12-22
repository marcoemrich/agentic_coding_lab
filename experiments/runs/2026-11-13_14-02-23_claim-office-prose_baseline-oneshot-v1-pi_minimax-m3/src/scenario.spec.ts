import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario.js';
import { Scenario } from './types.js';

describe('scenario processing', () => {
  it('quotes a single sword', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    };
    expect(runScenario(scenario)).toEqual([{ premium: 115 }]);
  });

  it('quotes a policy and settles two claims against it', () => {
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
    expect(runScenario(scenario)).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('discounts every contract after the first one', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'amulet' }] },
      ],
    };
    expect(runScenario(scenario)).toEqual([{ premium: 93 }, { premium: 46 }]);
  });

  it('keeps the policies of several quotes apart', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'amulet' }] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 300 }] },
        },
      ],
    };
    expect(runScenario(scenario)).toEqual([
      { premium: 115 },
      { premium: 56 },
      { payout: 200, remainingCap: 1000 },
    ]);
  });

  it('rejects a claim for an unknown policy', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'claim',
          policy: 3,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 100 }] },
        },
      ],
    };
    expect(() => runScenario(scenario)).toThrow();
  });
});
