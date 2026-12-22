import { describe, expect, it } from 'vitest';

import { computePremium, insuranceSum, runScenario } from './claimOffice.js';
import type { Item, Scenario } from './model.js';

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };
const LOYAL_CUSTOMER = { yearsWithMHPCO: 5 };

function item(overrides: Partial<Item> & { type: string }): Item {
  return { material: 'steel', enchantment: 0, cursed: false, ...overrides };
}

function quoteScenario(
  customer: { yearsWithMHPCO: number },
  ...quotes: Item[][]
): Scenario {
  return {
    customer,
    steps: quotes.map((items) => ({ op: 'quote' as const, items })),
  };
}

// ---------------------------------------------------------------------
// Quoting — base premiums
// ---------------------------------------------------------------------

describe('quoting: base premiums (first contract, new customer)', () => {
  it('charges 100 G base + 10 % initial surcharge + 5 G fee for a sword', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'sword' })]),
    );
    expect(results).toEqual([{ premium: 115 }]);
  });

  it('charges 60 G base for an amulet', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'amulet' })]),
    );
    expect(results[0]).toEqual({ premium: 66 + 5 });
  });

  it('charges 80 G base for a staff', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'staff' })]),
    );
    expect(results[0]).toEqual({ premium: 88 + 5 });
  });

  it('charges 40 G base for a potion', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'potion' })]),
    );
    expect(results[0]).toEqual({ premium: 44 + 5 });
  });

  it('charges 25 G base for a single component', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'rune' })]),
    );
    // 25 * 1.1 = 27.5 -> rounded up to 28 in MHPCO's favor, + 5 fee
    expect(results[0]).toEqual({ premium: 33 });
  });

  it('sums several items', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'sword' }),
        item({ type: 'potion' }),
      ]),
    );
    // (100 + 40) * 1.1 = 154 + 5
    expect(results[0]).toEqual({ premium: 159 });
  });
});

// ---------------------------------------------------------------------
// Quoting — component triples
// ---------------------------------------------------------------------

describe('quoting: component building blocks', () => {
  it('offers 3 alike components at a special base premium of 60 G', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'rune' }),
        item({ type: 'rune' }),
        item({ type: 'rune' }),
      ]),
    );
    // 60 * 1.1 = 66 + 5
    expect(results[0]).toEqual({ premium: 71 });
  });

  it('charges regular component price for leftovers beyond full triples', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, Array.from({ length: 4 }, () =>
        item({ type: 'moonstone' }),
      )),
    );
    // (60 + 25) * 1.1 = 93.5 -> 94 + 5
    expect(results[0]).toEqual({ premium: 99 });
  });

  it('does not mix component types into one building block', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'rune' }),
        item({ type: 'rune' }),
        item({ type: 'moonstone' }),
      ]),
    );
    // 3 * 25 * 1.1 = 82.5 -> 83 + 5
    expect(results[0]).toEqual({ premium: 88 });
  });
});

// ---------------------------------------------------------------------
// Quoting — risk surcharges
// ---------------------------------------------------------------------

describe('quoting: risk surcharges', () => {
  it('adds a 50 % surcharge for cursed items', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'sword', cursed: true })]),
    );
    // 100 * 1.5 * 1.1 = 165 + 5
    expect(results[0]).toEqual({ premium: 170 });
  });

  it('adds a 30 % surcharge for enchantment level 5 and above', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'staff', enchantment: 5 }),
      ]),
    );
    // 80 * 1.3 * 1.1 = 114.4 -> 115 + 5
    expect(results[0]).toEqual({ premium: 120 });
  });

  it('does not add the enchantment surcharge below level 5', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'staff', enchantment: 4 }),
      ]),
    );
    expect(results[0]).toEqual({ premium: 88 + 5 });
  });

  it('stacks cursed and highly enchanted surcharges', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'sword', cursed: true, enchantment: 7 }),
      ]),
    );
    // 100 * 1.8 * 1.1 = 198 + 5
    expect(results[0]).toEqual({ premium: 203 });
  });

  it('applies surcharges per item only', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'sword', cursed: true }),
        item({ type: 'sword' }),
      ]),
    );
    // (150 + 100) * 1.1 = 275 + 5
    expect(results[0]).toEqual({ premium: 280 });
  });
});

// ---------------------------------------------------------------------
// Quoting — customer discounts
// ---------------------------------------------------------------------

describe('quoting: loyalty and contract discounts', () => {
  it('grants a 20 % loyalty discount after 2 years with MHPCO', () => {
    const { results } = runScenario(
      quoteScenario({ yearsWithMHPCO: 2 }, [item({ type: 'sword' })]),
    );
    // 100 * 0.8 * 1.1 = 88 + 5
    expect(results[0]).toEqual({ premium: 93 });
  });

  it('does not grant the loyalty discount below 2 years', () => {
    const { results } = runScenario(
      quoteScenario({ yearsWithMHPCO: 1 }, [item({ type: 'sword' })]),
    );
    expect(results[0]).toEqual({ premium: 115 });
  });

  it('grants a 15 % discount on every contract after the first', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [item({ type: 'sword' })], [
        item({ type: 'sword' }),
      ]),
    );
    // first: 100 * 1.1 + 5 = 115
    // second: 100 * 0.85 + 5 = 90
    expect(results).toEqual([{ premium: 115 }, { premium: 90 }]);
  });

  it('always adds the 5 G processing fee', () => {
    expect(computePremium(NEW_CUSTOMER, [item({ type: 'sword' })], 1) % 1).toBe(0);
    const { results } = runScenario(
      quoteScenario(LOYAL_CUSTOMER, [item({ type: 'amulet' })]),
    );
    // 60 * 0.8 * 1.1 = 52.8 -> 53 + 5
    expect(results[0]).toEqual({ premium: 58 });
  });
});

// ---------------------------------------------------------------------
// Quoting — rounding
// ---------------------------------------------------------------------

describe('quoting: rounding in the MHPCO\'s favor', () => {
  it('rounds premiums up to whole G', () => {
    const { results } = runScenario(
      quoteScenario(NEW_CUSTOMER, [
        item({ type: 'rune', cursed: true }),
      ]),
    );
    // 25 * 1.5 * 1.1 = 41.25 -> 42 + 5
    expect(results[0]).toEqual({ premium: 47 });
  });
});

// ---------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------

describe('claims', () => {
  const amuletPolicy: Scenario = {
    customer: LOYAL_CUSTOMER,
    steps: [
      { op: 'quote', items: [item({ type: 'amulet' })] },
    ],
  };

  it('applies a 100 G deductible per damage event', () => {
    const scenario: Scenario = {
      ...amuletPolicy,
      steps: [
        ...amuletPolicy.steps,
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const scenario: Scenario = {
      ...amuletPolicy,
      steps: [
        ...amuletPolicy.steps,
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'scratch',
            damages: [{ itemType: 'amulet', amount: 80 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('deducts the deductible per claim, not per damaged item', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        {
          op: 'quote',
          items: [item({ type: 'sword' }), item({ type: 'staff' })],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'dragon attack',
            damages: [
              { itemType: 'sword', amount: 150 },
              { itemType: 'staff', amount: 100 },
            ],
          },
        },
      ],
    };
    // 250 - 100 deductible = 150; cap 2 * 1800 = 3600
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 150, remainingCap: 3450 });
  });

  it('reimburses damage to enchantment level >= 8 items at 50 %', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'sword', enchantment: 8 })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'sword', amount: 400 }],
          },
        },
      ],
    };
    // 400 * 0.5 - 100 = 100
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it('reimburses lower enchantment levels fully', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'sword', enchantment: 7 })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'sword', amount: 400 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it('reimburses damage to dragon material items fully', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'sword', material: 'dragon' })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 400 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it('reimburses dragon material fully even at high enchantment', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        {
          op: 'quote',
          items: [
            item({ type: 'sword', material: 'dragon', enchantment: 9 }),
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 400 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it('does not reimburse damage to items not covered by the policy', () => {
    const scenario: Scenario = {
      ...amuletPolicy,
      steps: [
        ...amuletPolicy.steps,
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'theft',
            damages: [{ itemType: 'sword', amount: 500 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('caps the total payout per policy at twice the insurance sum', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'staff' })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'explosion',
            damages: [{ itemType: 'staff', amount: 2000 }],
          },
        },
      ],
    };
    // 2000 - 100 = 1900 > cap of 1600
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 1600, remainingCap: 0 });
  });

  it('tracks the cap across several claims on the same policy', () => {
    const scenario: Scenario = {
      customer: LOYAL_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'amulet' })] },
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
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'flood',
            damages: [{ itemType: 'amulet', amount: 1000 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
      // 1000 - 100 = 900 <= remaining cap 950
      { payout: 900, remainingCap: 50 },
    ]);
  });

  it('pays nothing once the cap is exhausted', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'potion' })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'explosion',
            damages: [{ itemType: 'potion', amount: 1500 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'potion', amount: 300 }],
          },
        },
      ],
    };
    // cap = 800; first claim 1400 -> capped at 800; second claim -> 0
    const { results } = runScenario(scenario);
    expect(results[1]).toEqual({ payout: 800, remainingCap: 0 });
    expect(results[2]).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('supports several independent policies in one scenario', () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        { op: 'quote', items: [item({ type: 'sword' })] },
        { op: 'quote', items: [item({ type: 'staff' })] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: 300 }],
          },
        },
        {
          op: 'claim',
          policy: 1,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'staff', amount: 300 }],
          },
        },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results).toEqual([
      { premium: 115 },
      { premium: 73 },
      { payout: 200, remainingCap: 1800 },
      { payout: 200, remainingCap: 1400 },
    ]);
  });
});

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------

describe('insuranceSum', () => {
  it('sums the insured values from the price list', () => {
    expect(
      insuranceSum([
        item({ type: 'sword' }),
        item({ type: 'rune' }),
        item({ type: 'moonstone' }),
      ]),
    ).toBe(1500);
  });
});
