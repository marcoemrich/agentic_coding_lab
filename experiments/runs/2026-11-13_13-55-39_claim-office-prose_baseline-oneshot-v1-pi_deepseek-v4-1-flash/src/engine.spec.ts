import { describe, expect, it } from 'vitest';
import { runScenario } from './engine.js';
import type { Scenario } from './types.js';

function results(scenario: Scenario) {
  return runScenario(scenario);
}

describe('scenario engine', () => {
  it('quotes a single newcomer sword', () => {
    expect(
      results({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 3 }] }],
      }),
    ).toEqual([{ premium: 115 }]);
  });

  it('tracks the contract index across quote steps', () => {
    expect(
      results({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: 'quote', items: [{ type: 'potion' }] },
          { op: 'quote', items: [{ type: 'sword', enchantment: 7, cursed: true }] },
        ],
      }),
    ).toEqual([{ premium: 41 }, { premium: 160 }]);
  });

  it('resolves a claim against the policy at its step index', () => {
    expect(
      results({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: 'quote', items: [{ type: 'amulet', enchantment: 2 }] },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
          },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'spell', damages: [{ itemType: 'amulet', amount: 250 }] },
          },
        ],
      }),
    ).toEqual([
      { premium: 59 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('keeps results aligned with all steps, including multiple policies', () => {
    expect(
      results({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'sword', enchantment: 5, cursed: true },
              { type: 'amulet', enchantment: 2 },
              { type: 'potion' },
            ],
          },
          { op: 'quote', items: [{ type: 'staff', material: 'dragon', enchantment: 7 }] },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'dragon attack',
              damages: [
                { itemType: 'sword', amount: 1500 },
                { itemType: 'amulet', amount: 400 },
              ],
            },
          },
          {
            op: 'claim',
            policy: 1,
            incident: { cause: 'spell mishap', damages: [{ itemType: 'staff', amount: 500 }] },
          },
        ],
      }),
    ).toEqual([
      { premium: 265 },
      { premium: 89 },
      { payout: 1700, remainingCap: 2300 },
      { payout: 400, remainingCap: 1200 },
    ]);
  });

  it('rejects a claim against an unknown policy index', () => {
    expect(() =>
      results({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'claim',
            policy: 3,
            incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 100 }] },
          },
        ],
      }),
    ).toThrow(/unknown policy/);
  });
});
