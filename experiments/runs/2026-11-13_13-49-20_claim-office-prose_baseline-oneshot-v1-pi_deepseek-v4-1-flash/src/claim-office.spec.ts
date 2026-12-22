import { describe, expect, it } from 'vitest';
import { processScenario } from './claim-office';
import type { Scenario } from './types';

const scenario = (yearsWithMHPCO: number, steps: Scenario['steps']): Scenario => ({
  customer: { yearsWithMHPCO },
  steps,
});

describe('processScenario', () => {
  it('returns one result per step, in input order', () => {
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'amulet' }] },
      ]),
    );
    // the second quote is a follow-up: 60 + 6 initial assessment - 9 follow-up + 5
    expect(result.results).toEqual([{ premium: 115 }, { premium: 62 }]);
  });

  it('treats the first quote as the first insurance and later ones as follow-ups', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'potion', enchantment: 0 }] },
        { op: 'quote', items: [{ type: 'sword', enchantment: 7, cursed: true }] },
      ]),
    );
    expect(result.results).toEqual([{ premium: 41 }, { premium: 160 }]);
  });

  it('resolves a claim against the policy of the referenced quote step', () => {
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'sword', enchantment: 3 }] },
        { op: 'quote', items: [{ type: 'amulet', enchantment: 2 }] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 300 }] },
        },
      ]),
    );
    expect(result.results[2]).toEqual({ payout: 200, remainingCap: 1000 });
  });

  it('tracks the remaining cap across successive claims on one policy', () => {
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'sword', enchantment: 3 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fall', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fall again', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
      ]),
    );
    expect(result.results).toEqual([
      { premium: 115 },
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it('rejects a claim that references a step that is not a quote', () => {
    expect(() =>
      processScenario(
        scenario(0, [
          { op: 'quote', items: [{ type: 'sword' }] },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] },
          },
          {
            op: 'claim',
            policy: 1,
            incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] },
          },
        ]),
      ),
    ).toThrow(/steps\[2\]\.policy/);
  });

  it('handles a multi-policy, multi-item story', () => {
    const result = processScenario(
      scenario(5, [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 5, cursed: true },
            { type: 'amulet', material: 'silver', enchantment: 2 },
            { type: 'potion', material: 'glass', enchantment: 0 },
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
      ]),
    );
    expect(result.results).toEqual([
      { premium: 265 },
      { premium: 89 },
      { payout: 1700, remainingCap: 2300 },
      { payout: 400, remainingCap: 1200 },
    ]);
  });
});
