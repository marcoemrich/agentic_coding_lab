import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario';
import type { Scenario } from './types';

const scenario = (yearsWithMHPCO: number, steps: Scenario['steps']): Scenario => ({
  customer: { yearsWithMHPCO },
  steps,
});

describe('scenario: sequencing', () => {
  it('returns one result per step, in order', () => {
    const outcome = runScenario(
      scenario(5, [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2 }] },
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
      ]),
    );
    expect(outcome.results).toHaveLength(3);
    expect(outcome.results[0]).toEqual({ premium: expect.any(Number) });
    expect(outcome.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(outcome.results[2]).toEqual({ payout: 150, remainingCap: 950 });
  });

  it('counts contracts across quotes for the follow-up discount', () => {
    const outcome = runScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'potion', material: 'glass', enchantment: 0 }] },
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 7, cursed: true }] },
      ]),
    );
    expect(outcome.results).toEqual([{ premium: 41 }, { premium: 160 }]);
  });

  it('tracks caps independently per policy', () => {
    const outcome = runScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'a', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'b', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ]),
    );
    expect(outcome.results[2]).toEqual({ payout: 1400, remainingCap: 600 });
    expect(outcome.results[3]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('rejects a claim that references a missing policy', () => {
    expect(() =>
      runScenario(
        scenario(0, [
          {
            op: 'claim',
            policy: 3,
            incident: { cause: 'x', damages: [{ itemType: 'sword', amount: 100 }] },
          },
        ]),
      ),
    ).toThrow(/policy 3/);
  });
});
