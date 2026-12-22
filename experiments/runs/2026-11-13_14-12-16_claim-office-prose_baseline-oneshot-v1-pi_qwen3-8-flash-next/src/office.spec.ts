import { describe, expect, it } from 'vitest';
import { runScenario } from './office.js';
import type { Scenario } from './office.js';

const plainAmulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
const plainSword = { type: 'sword', material: 'steel', enchantment: 0, cursed: false };

describe('runScenario', () => {
  it('quotes a single plain sword (schema example 1)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] }],
    };
    // 100 * 1.10 + 5
    expect(runScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it('quotes, then pays two claims on the same policy (schema example 2)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [plainAmulet] },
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
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 }, // 60 * 0.80 * 1.10 + 5 = 57.8 → 58
        { payout: 100, remainingCap: 1100 }, // 200 - 100, cap 1200
        { payout: 150, remainingCap: 950 }, // 250 - 100, cap 1100
      ],
    });
  });

  it('resolves a claim against a policy created by a later quote', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [plainAmulet] },
        { op: 'quote', items: [plainSword] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'joust', damages: [{ itemType: 'sword', amount: 300 }] },
        },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 }, // amulet, first contract, loyal: 60 * 0.80 * 1.10 + 5
        { premium: 73 }, // sword, second contract, loyal: 100 * 0.80 * 0.85 + 5
        { payout: 200, remainingCap: 1800 }, // 300 - 100, cap 2000
      ],
    });
  });

  it('counts contracts by quote steps, so the second quote gets the repeat discount', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [plainSword] }, { op: 'quote', items: [plainSword] }],
    };
    expect(runScenario(scenario)).toEqual({
      results: [{ premium: 115 }, { premium: 90 }], // 100 * 1.10 + 5 / 100 * 0.85 + 5
    });
  });

  it('keeps the cap of each policy independent', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [plainSword] },
        { op: 'quote', items: [{ type: 'potion', material: 'glass', enchantment: 0, cursed: false }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'duel', damages: [{ itemType: 'sword', amount: 2000 }] },
        },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'spilled', damages: [{ itemType: 'potion', amount: 400 }] },
        },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 115 }, // sword, first contract: 100 * 1.10 + 5
        { premium: 39 }, // potion, second contract: 40 * 0.85 + 5
        { payout: 1900, remainingCap: 100 }, // 2000 - 100, cap 2000
        { payout: 300, remainingCap: 500 }, // 400 - 100, cap 800, untouched by the first claim
      ],
    });
  });

  it('rejects a claim that references a policy that does not exist', () => {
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
    expect(() => runScenario(scenario)).toThrow(/unknown policy 3/);
  });
});
