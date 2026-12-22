import { describe, expect, it } from 'vitest';

import {
  insuranceSum,
  isQuoteResult,
  processScenario,
  quote,
  type ItemInput,
  type Scenario,
} from './office.js';

/** Convenience helper for building a scenario. */
function scenario(
  yearsWithMHPCO: number,
  steps: Scenario['steps'],
): Scenario {
  return { customer: { yearsWithMHPCO }, steps };
}

/** Convenience helper for quoting a single-step scenario. */
function quoteOnly(yearsWithMHPCO: number, items: ItemInput[]): number {
  const result = processScenario(
    scenario(yearsWithMHPCO, [{ op: 'quote', items }]),
  ).results[0];
  if (!isQuoteResult(result)) throw new Error('expected a quote result');
  return result.premium;
}

/**
 * Premium of a single contract for a loyal customer (>= 2 years).
 * An established customer's contract is always "after their first",
 * so it carries the 15 % repeat-contract discount and the 20 % loyalty
 * discount. The multiplications mirror the implementation's order
 * (x 0.85, then x 0.8) so floating point behaves identically.
 */
function loyal(base: number): number {
  return Math.ceil(base * 0.85 * 0.8 - 1e-9) + 5;
}

// ---------------------------------------------------------------------------
// Base premiums
// ---------------------------------------------------------------------------

describe('base premiums (price list)', () => {
  it('charges the base premium for each main item', () => {
    expect(quoteOnly(3, [{ type: 'sword' }])).toBe(loyal(100));
    expect(quoteOnly(3, [{ type: 'amulet' }])).toBe(loyal(60));
    expect(quoteOnly(3, [{ type: 'staff' }])).toBe(loyal(80));
    expect(quoteOnly(3, [{ type: 'potion' }])).toBe(loyal(40));
  });

  it('charges 25 G base premium for a lone component', () => {
    expect(quoteOnly(3, [{ type: 'rune' }])).toBe(loyal(25));
    expect(quoteOnly(3, [{ type: 'moonstone' }])).toBe(loyal(25));
  });

  it('adds a 5 G processing fee to every premium', () => {
    // Brand-new customer's first insurance: 25 x 1.1 = 27.5 -> 28, + 5 fee.
    expect(quoteOnly(0, [{ type: 'rune' }])).toBe(28 + 5);
  });

  it('sums the base premiums of several items', () => {
    // sword (100) + amulet (60) + potion (40) = 200
    expect(
      quoteOnly(2, [
        { type: 'sword' },
        { type: 'amulet' },
        { type: 'potion' },
      ]),
    ).toBe(loyal(200));
  });
});

// ---------------------------------------------------------------------------
// Building blocks of 3 alike components
// ---------------------------------------------------------------------------

describe('building blocks of 3 alike components', () => {
  it('charges 60 G base premium for a block of 3 runes', () => {
    // Block (60) + 2 single runes (2 x 25 = 50) = 110
    expect(
      quoteOnly(2, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
      ]),
    ).toBe(loyal(110));
  });

  it('charges exactly the block price for exactly 3 alike components', () => {
    expect(
      quoteOnly(2, [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }]),
    ).toBe(loyal(60));
  });

  it('charges two blocks for 6 alike components', () => {
    expect(
      quoteOnly(2, Array.from({ length: 6 }, () => ({ type: 'moonstone' }))),
    ).toBe(loyal(120));
  });

  it('does not combine different kinds of components into one block', () => {
    // 2 runes (50) + 2 moonstones (50) = 100
    expect(
      quoteOnly(2, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'moonstone' },
        { type: 'moonstone' },
      ]),
    ).toBe(loyal(100));
  });

  it('does not put main items into building blocks', () => {
    // 3 swords: 300
    expect(
      quoteOnly(2, [{ type: 'sword' }, { type: 'sword' }, { type: 'sword' }]),
    ).toBe(loyal(300));
  });
});

// ---------------------------------------------------------------------------
// Risk surcharges
// ---------------------------------------------------------------------------

describe('risk surcharges', () => {
  it('adds a 50 % surcharge for cursed items', () => {
    // 100 x 1.5 = 150
    expect(quoteOnly(2, [{ type: 'sword', cursed: true }])).toBe(loyal(150));
  });

  it('adds a 30 % surcharge for highly enchanted items (level >= 5)', () => {
    // 100 x 1.3 = 130
    expect(quoteOnly(2, [{ type: 'sword', enchantment: 5 }])).toBe(loyal(130));
  });

  it('does not surcharge items enchanted below level 5', () => {
    expect(quoteOnly(2, [{ type: 'sword', enchantment: 4 }])).toBe(loyal(100));
  });

  it('adds both surcharges for a cursed and highly enchanted item', () => {
    // 100 x (1 + 0.5 + 0.3) = 180
    expect(
      quoteOnly(2, [{ type: 'sword', enchantment: 6, cursed: true }]),
    ).toBe(loyal(180));
  });

  it('applies surcharges per item, not per contract', () => {
    // cursed sword 150 + plain amulet 60 = 210
    expect(
      quoteOnly(2, [
        { type: 'sword', cursed: true },
        { type: 'amulet' },
      ]),
    ).toBe(loyal(210));
  });

  it('surcharges only the cursed members of a building block', () => {
    // The first three alike components form the block (3 x 20 = 60),
    // the cursed rune stays a single (25 x 1.5 = 37.5), and the last
    // rune a plain single (25): raw = 60 + 37.5 + 25 = 122.5.
    expect(
      quoteOnly(2, [
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune', cursed: true },
        { type: 'rune' },
      ]),
    ).toBe(loyal(122.5));
  });

  it('surcharges every member of an all-cursed building block', () => {
    // Block members at 20 base each, cursed: 20 x 1.5 = 30 -> 90 raw.
    expect(
      quoteOnly(2, [
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
      ]),
    ).toBe(loyal(90));
  });
});

// ---------------------------------------------------------------------------
// Customer modifiers
// ---------------------------------------------------------------------------

describe('customer modifiers', () => {
  it('adds a 10 % initial assessment surcharge on a first insurance', () => {
    // Brand-new customer's very first contract: 100 x 1.1 = 110
    expect(quoteOnly(0, [{ type: 'sword' }])).toBe(110 + 5);
  });

  it('gives a 15 % discount on each contract after the first', () => {
    // Brand-new customer, second contract: 100 x 0.85 = 85
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ]),
    );
    const [first, second] = result.results;
    if (!isQuoteResult(first) || !isQuoteResult(second)) {
      throw new Error('expected quote results');
    }
    expect(first.premium).toBe(110 + 5);
    expect(second.premium).toBe(85 + 5);
  });

  it('gives a 20 % loyalty discount to customers of 2 or more years', () => {
    // A 1-year customer: repeat discount only, 100 x 0.85 = 85.
    expect(quoteOnly(1, [{ type: 'sword' }])).toBe(85 + 5);
    // A 2-year customer: repeat + loyalty, 100 x 0.85 x 0.8 = 68.
    expect(quoteOnly(2, [{ type: 'sword' }])).toBe(68 + 5);
    expect(quoteOnly(10, [{ type: 'sword' }])).toBe(68 + 5);
  });

  it('gives no loyalty discount in the first year', () => {
    // 1-year customer: repeat contract discount, but no loyalty discount.
    expect(quoteOnly(1, [{ type: 'sword' }])).toBe(85 + 5);
  });

  it('applies the repeat-contract and loyalty discounts together', () => {
    // Loyal customer, any contract: 100 x 0.85 x 0.8 = 68
    expect(quoteOnly(3, [{ type: 'sword' }])).toBe(68 + 5);
  });

  it('applies surcharges before the first insurance assessment', () => {
    // Cursed sword of a brand-new customer: 150 x 1.1 = 165
    expect(quoteOnly(0, [{ type: 'sword', cursed: true }])).toBe(165 + 5);
  });
});

// ---------------------------------------------------------------------------
// Rounding
// ---------------------------------------------------------------------------

describe('rounding', () => {
  it("rounds premiums up to whole G in the MHPCO's favor", () => {
    // Cursed amulet, brand-new customer, first contract:
    // 60 x 1.5 = 90 -> 90 x 1.1 = 99 -> 99, + 5
    expect(quoteOnly(0, [{ type: 'amulet', cursed: true }])).toBe(99 + 5);
  });

  it('rounds up when a surcharge produces a fractional premium', () => {
    // Cursed staff: 80 x 1.5 = 120 -> 120 x 1.1 = 132 -> 132 + 5
    expect(quoteOnly(0, [{ type: 'staff', cursed: true }])).toBe(132 + 5);
    // Cursed potion: 40 x 1.5 = 60 -> 60 x 1.1 = 66 -> 66 + 5
    expect(quoteOnly(0, [{ type: 'potion', cursed: true }])).toBe(66 + 5);
  });

  it('rounds up fractional component block premiums', () => {
    // Block of 3 cursed runes for a brand-new customer:
    // each member 20 x 1.5 = 30 -> 3 x 30 = 90 -> 90 x 1.1 = 99 -> 99 + 5
    expect(
      quoteOnly(0, [
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
        { type: 'rune', cursed: true },
      ]),
    ).toBe(99 + 5);
  });

  it('rounds a single cursed component up for a first insurance', () => {
    // 25 x 1.5 = 37.5 -> 37.5 x 1.1 = 41.25 -> roundUp = 42, + 5
    expect(quoteOnly(0, [{ type: 'rune', cursed: true }])).toBe(42 + 5);
  });
});

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

describe('claims', () => {
  it('subtracts a 100 G deductible per damage event', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 500 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 80 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('pays nothing for a damage of exactly the deductible', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 100 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('applies the deductible once per damage event, not per item', () => {
    const result = processScenario(
      scenario(3, [
        {
          op: 'quote',
          items: [{ type: 'sword' }, { type: 'amulet' }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [
              { itemType: 'sword', amount: 300 },
              { itemType: 'amulet', amount: 200 },
            ],
          },
        },
      ]),
    );
    // 300 + 200 = 500, minus 100 deductible = 400
    expect(result.results[1]).toEqual({ payout: 400, remainingCap: 2800 });
  });

  it('reimburses damage to enchantment level >= 8 items at 50 %', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword', enchantment: 8 }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'sword', amount: 500 }],
          },
        },
      ]),
    );
    // 500 x 0.5 = 250, minus 100 deductible = 150
    expect(result.results[1]).toEqual({ payout: 150, remainingCap: 1850 });
  });

  it('reimburses items below enchantment level 8 fully', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword', enchantment: 7 }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 500 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it("rounds a 50 % reimbursement down to whole G in the MHPCO's favor", () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword', enchantment: 8 }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'sword', amount: 201 }],
          },
        },
      ]),
    );
    // 201 x 0.5 = 100.5 -> floor 100, minus 100 deductible = 0
    expect(result.results[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('reimburses dragon material damage fully despite high enchantment', () => {
    const result = processScenario(
      scenario(3, [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'dragon', enchantment: 9 }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'dragon fire',
            damages: [{ itemType: 'sword', amount: 500 }],
          },
        },
      ]),
    );
    // Dragon material: fully reimbursed, 500 - 100 = 400
    expect(result.results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('reimburses dragon-bone items fully even at enchantment level >= 8', () => {
    const result = processScenario(
      scenario(3, [
        {
          op: 'quote',
          items: [{ type: 'staff', material: 'dragon bone', enchantment: 8 }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'staff', amount: 600 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 500, remainingCap: 1100 });
  });

  it('caps the total payout per policy at twice the insurance sum', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'amulet' }] }, // insurance sum 600
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 5000 }],
          },
        },
      ]),
    );
    // 5000 - 100 = 4900, capped at 1200
    expect(result.results[1]).toEqual({ payout: 1200, remainingCap: 0 });
  });

  it('tracks the remaining cap across successive claims', () => {
    const result = processScenario(
      scenario(5, [
        { op: 'quote', items: [{ type: 'amulet' }] }, // insurance sum 600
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
      ]),
    );
    // Claim 1: 200 - 100 = 100, remaining 1200 - 100 = 1100
    expect(result.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    // Claim 2: 250 - 100 = 150, remaining 1100 - 150 = 950
    expect(result.results[2]).toEqual({ payout: 150, remainingCap: 950 });
  });

  it('pays out only the remaining cap when it runs dry', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'amulet' }] }, // cap 1200
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 800 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'theft',
            damages: [{ itemType: 'amulet', amount: 800 }],
          },
        },
      ]),
    );
    // Claim 1: 800 - 100 = 700, remaining 500
    expect(result.results[1]).toEqual({ payout: 700, remainingCap: 500 });
    // Claim 2: 800 - 100 = 700 but only 500 remain
    expect(result.results[2]).toEqual({ payout: 500, remainingCap: 0 });
  });

  it('pays nothing once the cap is exhausted', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'potion' }] }, // cap 800
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'potion', amount: 1000 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spill',
            damages: [{ itemType: 'potion', amount: 300 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 800, remainingCap: 0 });
    expect(result.results[2]).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('mixes reimburse rates within one damage event', () => {
    const result = processScenario(
      scenario(3, [
        {
          op: 'quote',
          items: [
            { type: 'sword', enchantment: 8 }, // 50 %
            { type: 'amulet' }, // full
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'storm',
            damages: [
              { itemType: 'sword', amount: 300 },
              { itemType: 'amulet', amount: 200 },
            ],
          },
        },
      ]),
    );
    // 150 + 200 = 350, minus 100 deductible = 250
    expect(result.results[1]).toEqual({ payout: 250, remainingCap: 2950 });
  });

  it('handles damages for items not on the policy like ordinary items', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'confusion',
            damages: [{ itemType: 'amulet', amount: 300 }],
          },
        },
      ]),
    );
    // No matching policy item: treated as ordinary, fully reimbursable damage.
    expect(result.results[1]).toEqual({ payout: 200, remainingCap: 1800 });
  });
});

// ---------------------------------------------------------------------------
// Scenario plumbing
// ---------------------------------------------------------------------------

describe('scenario processing', () => {
  it('returns one result per step, in order', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'amulet' }] },
        {
          op: 'claim',
          policy: 1,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
      ]),
    );
    expect(result.results).toHaveLength(3);
    // Established customer: repeat + loyalty discount on both contracts.
    expect(result.results[0]).toEqual({ premium: 68 + 5 });
    expect(result.results[1]).toEqual({ premium: Math.ceil(60 * 0.68) + 5 });
    expect(result.results[2]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('keeps claim caps separate per policy', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] }, // policy 0
        { op: 'quote', items: [{ type: 'potion' }] }, // policy 1
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 2500 }],
          },
        },
        {
          op: 'claim',
          policy: 1,
          incident: {
            cause: 'spill',
            damages: [{ itemType: 'potion', amount: 500 }],
          },
        },
      ]),
    );
    // Policy 0 capped at 2000
    expect(result.results[2]).toEqual({ payout: 2000, remainingCap: 0 });
    // Policy 1 untouched: 500 - 100 = 400, cap 800
    expect(result.results[3]).toEqual({ payout: 400, remainingCap: 400 });
  });

  it('resolves policy references by zero-based step index', () => {
    const result = processScenario(
      scenario(3, [
        { op: 'quote', items: [{ type: 'sword' }] }, // step 0
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 300 }],
          },
        },
        { op: 'quote', items: [{ type: 'staff' }] }, // step 2
        {
          op: 'claim',
          policy: 2,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'staff', amount: 300 }],
          },
        },
      ]),
    );
    expect(result.results[1]).toEqual({ payout: 200, remainingCap: 1800 });
    expect(result.results[3]).toEqual({ payout: 200, remainingCap: 1400 });
  });

  it('treats a claim on a non-existent policy as a no-op', () => {
    const result = processScenario(
      scenario(3, [
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 300 }],
          },
        },
      ]),
    );
    expect(result.results[0]).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('computes the insurance sum from the price list', () => {
    expect(insuranceSum([{ type: 'sword' }])).toBe(1000);
    expect(insuranceSum([{ type: 'amulet' }])).toBe(600);
    expect(insuranceSum([{ type: 'staff' }])).toBe(800);
    expect(insuranceSum([{ type: 'potion' }])).toBe(400);
    expect(insuranceSum([{ type: 'rune' }])).toBe(250);
    expect(insuranceSum([{ type: 'moonstone' }])).toBe(250);
    expect(
      insuranceSum([{ type: 'sword' }, { type: 'amulet' }, { type: 'rune' }]),
    ).toBe(1850);
  });

  it('exposes quote() for direct use', () => {
    expect(quote([{ type: 'sword' }], 0, true)).toBe(110 + 5);
    expect(quote([{ type: 'sword' }], 0, false)).toBe(85 + 5);
    expect(quote([{ type: 'sword' }], 5, false)).toBe(68 + 5);
  });
});

// ---------------------------------------------------------------------------
// End-to-end scenarios (matching the prompt's schema examples)
// ---------------------------------------------------------------------------

describe('end-to-end scenarios from the prompt', () => {
  it('schema example 1 — quote only', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            {
              type: 'sword',
              material: 'steel',
              enchantment: 3,
              cursed: false,
            },
          ],
        },
      ],
    });
    expect(result).toEqual({ results: [{ premium: 115 }] });
  });

  it('schema example 2 — quote followed by two claims', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            {
              type: 'amulet',
              material: 'silver',
              enchantment: 2,
              cursed: false,
            },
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
    });
    expect(result).toEqual({
      results: [
        // Established customer: repeat (85 %) x loyalty (80 %):
        // 60 x 0.85 x 0.8 = 40.8 -> 41, + 5 fee
        { premium: 46 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});
