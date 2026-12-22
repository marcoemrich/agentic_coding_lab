import { describe, expect, it } from 'vitest';

import { runScenario } from './office.js';
import type { Scenario } from './types.js';

describe('scenario runner', () => {
  it('quotes a premium for a single sword', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results).toHaveLength(1);
    expect(results[0]).toEqual({ premium: 115 });
  });

  it('quotes and processes two claims against the same policy', () => {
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

    const { results } = runScenario(scenario);
    expect(results).toEqual([
      { premium: 53 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('keeps the cap of every policy separate', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 300 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] },
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results[2]).toEqual({ payout: 200, remainingCap: 600 });
    expect(results[3]).toEqual({ payout: 200, remainingCap: 1800 });
  });

  it('applies the repeat contract discount from the second quote on', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
      ],
    };

    const { results } = runScenario(scenario);
    // 40 * 1.1 + 5, 40 * 0.85 + 5, 40 * 0.85 + 5
    expect(results.map((result) => (result as { premium: number }).premium)).toEqual([49, 39, 39]);
  });

  it('resolves a policy reference by quote index as well as by step index', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] },
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it('resolves a policy reference that points at a non-quote step by quote index', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] },
        },
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 200 }] },
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results[3]).toEqual({ payout: 100, remainingCap: 700 });
  });

  it('pays out dragon material damage in full', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'dragonscale', enchantment: 9 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('pays out highly enchanted damage at 50 %', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 8 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };

    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 150, remainingCap: 1850 });
  });

  it('throws for a claim without a policy', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] },
        },
      ],
    };

    expect(() => runScenario(scenario)).toThrow();
  });
});
