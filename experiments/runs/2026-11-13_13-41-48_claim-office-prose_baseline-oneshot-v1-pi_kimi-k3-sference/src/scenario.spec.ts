import { describe, expect, it } from 'vitest';
import { runScenario, Scenario } from './scenario';

describe('scenario runner', () => {
  it('handles a quote-only scenario (schema example 1)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
          ],
        },
      ],
    };
    // 100 * 1.1 + 5 = 115
    expect(runScenario(scenario)).toEqual([{ premium: 115 }]);
  });

  it('handles a quote followed by two claims (schema example 2)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'amulet', material: 'silver', enchantment: 2, cursed: false },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'amulet', amount: 250 }],
          },
        },
      ],
    };
    // premium: 60 * (1 + 0.1 - 0.2) = 54, +5 = 59; cap = 1200
    // claim 1: 200 - 100 = 100, remaining 1100
    // claim 2: 250 - 100 = 150, remaining 950
    expect(runScenario(scenario)).toEqual([
      { premium: 59 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('tracks first insurance vs repeat contracts across quotes', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };
    // first: 100 * 1.1 + 5 = 115; second: 100 * 0.85 + 5 = 90
    expect(runScenario(scenario)).toEqual([{ premium: 115 }, { premium: 90 }]);
  });

  it('claims against different policies keep separate caps', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] }, // step 0, cap 800
        { op: 'quote', items: [{ type: 'staff' }] }, // step 1, cap 1600
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 300 }] },
        },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'staff', amount: 400 }] },
        },
      ],
    };
    // quote 1 (first contract, loyal): 40 * (1 + 0.1 - 0.2) = 36, +5 = 41
    // quote 2 (repeat, loyal): 80 * (1 - 0.15 - 0.2) = 52, +5 = 57
    expect(runScenario(scenario)).toEqual([
      { premium: 41 },
      { premium: 57 },
      { payout: 200, remainingCap: 600 },
      { payout: 300, remainingCap: 1300 },
    ]);
  });

  it('rejects claims against unknown policies', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'claim',
          policy: 3,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] },
        },
      ],
    };
    expect(() => runScenario(scenario)).toThrow(/unknown policy/);
  });
});
