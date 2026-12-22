import { describe, expect, it } from 'vitest';
import { runScenario } from './office.js';
import type { Scenario, Step } from './types.js';

const scenario = (customer: Scenario['customer'], steps: Step[]): Scenario => ({ customer, steps });

describe('runScenario', () => {
  it('prompt example 1: single sword quote', () => {
    const result = runScenario(
      scenario({ yearsWithMHPCO: 0 }, [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ]),
    );
    // 100 base, no surcharges; first contract x1.1 = 110; + 5 fee = 115
    expect(result).toEqual([{ premium: 115 }]);
  });

  it('prompt example 2: quote followed by two claims on the same policy', () => {
    const result = runScenario(
      scenario(
        { yearsWithMHPCO: 5 },
        [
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
      ),
    );
    // quote: 60 * 0.8 (loyalty) = 48, * 1.1 (first) = 52.8 -> 53, + 5 = 58
    // claim 1: 200 covered - 100 deductible = 100; cap 1200 -> 1100 left
    // claim 2: 250 covered - 100 deductible = 150; 1100 - 150 = 950 left
    expect(result).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('numbers contracts per customer in step order (15% discount from the second)', () => {
    const result = runScenario(
      scenario({ yearsWithMHPCO: 0 }, [
        { op: 'quote', items: [{ type: 'amulet' }] }, // 60 * 1.1 = 66 + 5 = 71
        { op: 'quote', items: [{ type: 'amulet' }] }, // 60 * 0.85 = 51 + 5 = 56
        { op: 'quote', items: [{ type: 'amulet' }] }, // third contract: same 15% discount -> 56
      ]),
    );
    expect(result).toEqual([{ premium: 71 }, { premium: 56 }, { premium: 56 }]);
  });

  it('resolves policies by zero-based step index, not quote number', () => {
    const result = runScenario(
      scenario({ yearsWithMHPCO: 0 }, [
        { op: 'quote', items: [{ type: 'amulet' }] }, // step 0, cap 1200
        { op: 'quote', items: [{ type: 'sword' }] }, // step 1, cap 2000
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'lightning', damages: [{ itemType: 'sword', amount: 200 }] },
        },
      ]),
    );
    expect(result).toEqual([
      { premium: 71 },
      { premium: 90 }, // second contract: 100 * 0.85 = 85, + 5
      { payout: 100, remainingCap: 1900 },
    ]);
  });

  it('keeps policies independent: each claim only drains its own cap', () => {
    const result = runScenario(
      scenario({ yearsWithMHPCO: 0 }, [
        { op: 'quote', items: [{ type: 'amulet' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 500 }] } },
        { op: 'claim', policy: 1, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] } },
      ]),
    );
    expect(result).toEqual([
      { premium: 71 },
      { premium: 90 },
      { payout: 400, remainingCap: 800 },
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it('high-enchantment and dragon rules flow through the scenario', () => {
    const result = runScenario(
      scenario({ yearsWithMHPCO: 0 }, [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'dragon', enchantment: 9 },
            { type: 'staff', material: 'oak', enchantment: 8 },
          ],
        },
        // dragon sword: full; high-enchanted staff: half
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'storm',
            damages: [
              { itemType: 'sword', amount: 400 },
              { itemType: 'staff', amount: 400 },
            ],
          },
        },
      ]),
    );
    // quote: sword 100 * 1.3 = 130; staff 80 * 1.3 = 104; sum 234 * 1.1 = 257.4 -> 258 + 5 = 263
    // claim: floor(400) + floor(200) = 600 covered - 100 = 500; cap 3600 -> 3100
    expect(result).toEqual([
      { premium: 263 },
      { payout: 500, remainingCap: 3100 },
    ]);
  });

  it('rejects a claim that references an unknown policy', () => {
    expect(() =>
      runScenario(
        scenario({ yearsWithMHPCO: 0 }, [
          { op: 'claim', policy: 3, incident: { cause: 'fire', damages: [] } },
        ]),
      ),
    ).toThrow(/unknown policy 3/);
  });

  it('rejects an unknown op', () => {
    expect(() =>
      runScenario(
        scenario({ yearsWithMHPCO: 0 }, [
          { op: 'audit' } as unknown as Step,
        ]),
      ),
    ).toThrow(/Unknown op/);
  });
});
