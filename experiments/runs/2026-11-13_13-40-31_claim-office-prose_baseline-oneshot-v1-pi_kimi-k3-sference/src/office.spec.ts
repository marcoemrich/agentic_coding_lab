import { describe, expect, it } from 'vitest';
import { runScenario } from './office.js';
import { computeQuote } from './pricing.js';
import { createPolicy, processClaim } from './claims.js';
import type { Item, Scenario } from './types.js';

const newCustomer = { yearsWithMHPCO: 0 };
const loyalCustomer = { yearsWithMHPCO: 5 };

function quoteResult(customer: { yearsWithMHPCO: number }, items: Item[], priorContracts = 0) {
  return computeQuote(customer, items, priorContracts).premium;
}

describe('quoting', () => {
  it('prices a plain sword: base 100 + 10 % first insurance + 5 fee', () => {
    expect(quoteResult(newCustomer, [{ type: 'sword' }])).toBe(115);
  });

  it('prices amulet, staff and potion according to the price list', () => {
    expect(quoteResult(newCustomer, [{ type: 'amulet' }])).toBe(71); // 60 + 6 + 5
    expect(quoteResult(newCustomer, [{ type: 'staff' }])).toBe(93); // 80 + 8 + 5
    expect(quoteResult(newCustomer, [{ type: 'potion' }])).toBe(49); // 40 + 4 + 5
  });

  it('prices components at 25 G each', () => {
    expect(quoteResult(newCustomer, [{ type: 'rune' }])).toBe(33); // 25 + 2.5 -> 28 + 5
    expect(quoteResult(newCustomer, [{ type: 'moonstone' }, { type: 'moonstone' }])).toBe(60); // 50 + 5 + 5
  });

  it('offers a building block of 3 alike components at 60 G', () => {
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }];
    expect(quoteResult(newCustomer, items)).toBe(71); // 60 + 6 + 5
  });

  it('mixes trios and leftover components', () => {
    const items = [
      { type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' },
      { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' },
    ];
    // base = 60 + 25 + 60 = 145; +14.5 -> 160; + 5
    expect(quoteResult(newCustomer, items)).toBe(165);
  });

  it('only groups alike components into trios', () => {
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }];
    // base = 3 * 25 = 75; +7.5 -> 83; + 5
    expect(quoteResult(newCustomer, items)).toBe(88);
  });

  it('adds a 50 % surcharge for cursed items', () => {
    expect(quoteResult(newCustomer, [{ type: 'sword', cursed: true }])).toBe(170); // 150 + 15 + 5
  });

  it('adds a 30 % surcharge for enchantment level >= 5', () => {
    expect(quoteResult(newCustomer, [{ type: 'sword', enchantment: 5 }])).toBe(148); // 130 + 13 + 5
    expect(quoteResult(newCustomer, [{ type: 'sword', enchantment: 4 }])).toBe(115);
  });

  it('combines cursed and enchantment surcharges', () => {
    expect(quoteResult(newCustomer, [{ type: 'sword', cursed: true, enchantment: 6 }])).toBe(203); // 180 + 18 + 5
  });

  it('surcharges cursed components on their 25 G base', () => {
    expect(quoteResult(newCustomer, [{ type: 'rune', cursed: true }])).toBe(47); // 37.5 -> 38 + 3.8 -> 42 + 5
  });

  it('rounds surcharges up in the MHPCO favor', () => {
    // potion: 40 + 4 (10 %) + 5 = 49, no rounding needed; use cursed potion:
    // 40 * 1.5 = 60 -> 66 -> 71
    expect(quoteResult(newCustomer, [{ type: 'potion', cursed: true }])).toBe(71);
  });

  it('grants loyal customers a 20 % discount', () => {
    // first contract: 100 - 20 = 80; + 10 % -> 88; + 5 = 93
    expect(quoteResult(loyalCustomer, [{ type: 'sword' }])).toBe(93);
  });

  it('rounds the loyalty discount down in the MHPCO favor', () => {
    // amulet: 60 - 12 = 48; + 4.8 -> ceil 5 -> 53; + 5 = 58
    expect(quoteResult(loyalCustomer, [{ type: 'amulet' }])).toBe(58);
  });

  it('customers with exactly 2 years qualify for the loyalty discount', () => {
    expect(quoteResult({ yearsWithMHPCO: 2 }, [{ type: 'sword' }])).toBe(93);
    expect(quoteResult({ yearsWithMHPCO: 1 }, [{ type: 'sword' }])).toBe(115);
  });

  it('charges no first-insurance surcharge and no second-contract discount on the first contract', () => {
    // covered by base tests, but explicit: second contract for new customer
    expect(quoteResult(newCustomer, [{ type: 'sword' }], 1)).toBe(90); // 100 - 15 + 5
  });

  it('gives a 15 % discount on each contract after the first', () => {
    expect(quoteResult(newCustomer, [{ type: 'sword' }], 2)).toBe(90);
    expect(quoteResult(loyalCustomer, [{ type: 'sword' }], 1)).toBe(73); // 80 - 12 + 5
  });

  it('counts contracts per scenario, not per step', () => {
    const scenario: Scenario = {
      customer: newCustomer,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };
    const results = runScenario(scenario);
    expect(results).toEqual([{ premium: 115 }, { premium: 90 }, { premium: 90 }]);
  });
});

describe('claims', () => {
  it('reimburses plain damage minus the 100 G deductible', () => {
    const policy = createPolicy([{ type: 'amulet' }], 600);
    expect(processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] }))
      .toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('never pays below zero when damage is under the deductible', () => {
    const policy = createPolicy([{ type: 'amulet' }], 600);
    expect(processClaim(policy, { cause: 'scratch', damages: [{ itemType: 'amulet', amount: 80 }] }))
      .toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('reimburses enchantment >= 8 damage at 50 %', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 8 }], 1000);
    expect(processClaim(policy, { cause: 'duel', damages: [{ itemType: 'sword', amount: 500 }] }))
      .toEqual({ payout: 150, remainingCap: 1850 });
  });

  it('fully reimburses dragon material even with high enchantment', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 9 }], 1000);
    expect(processClaim(policy, { cause: 'duel', damages: [{ itemType: 'sword', amount: 500 }] }))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('fully reimburses dragon material at any enchantment level', () => {
    const policy = createPolicy([{ type: 'staff', material: 'dragon', enchantment: 1 }], 800);
    expect(processClaim(policy, { cause: 'fire', damages: [{ itemType: 'staff', amount: 300 }] }))
      .toEqual({ payout: 200, remainingCap: 1400 });
  });

  it('caps the total payout at twice the insurance sum across claims', () => {
    const policy = createPolicy([{ type: 'amulet' }], 600); // cap 1200
    const first = processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 2000 }] });
    expect(first).toEqual({ payout: 1200, remainingCap: 0 });
    const second = processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 500 }] });
    expect(second).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('applies the deductible per damage event', () => {
    const policy = createPolicy([{ type: 'amulet' }], 600);
    processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] });
    const second = processClaim(policy, { cause: 'flood', damages: [{ itemType: 'amulet', amount: 250 }] });
    expect(second).toEqual({ payout: 150, remainingCap: 950 });
  });

  it('sums damages within one event before the deductible', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'potion' }], 1400);
    const result = processClaim(policy, {
      cause: 'explosion',
      damages: [
        { itemType: 'sword', amount: 150 },
        { itemType: 'potion', amount: 100 },
      ],
    });
    expect(result).toEqual({ payout: 150, remainingCap: 2650 });
  });
});

describe('scenario end-to-end', () => {
  it('handles the quote + two claims example shape', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    };
    expect(runScenario(scenario)).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('keeps policies independent', () => {
    const scenario: Scenario = {
      customer: newCustomer,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'claim', policy: 1, incident: { cause: 'spill', damages: [{ itemType: 'potion', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'duel', damages: [{ itemType: 'sword', amount: 300 }] } },
      ],
    };
    expect(runScenario(scenario)).toEqual([
      { premium: 115 },
      { premium: 39 }, // 40 - 6 + 5
      { payout: 100, remainingCap: 700 },
      { payout: 200, remainingCap: 1800 },
    ]);
  });
});
