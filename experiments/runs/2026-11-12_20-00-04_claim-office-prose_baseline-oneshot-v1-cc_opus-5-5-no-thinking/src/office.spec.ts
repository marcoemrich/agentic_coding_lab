import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createPolicy, itemsPremium, processClaim, quotePremium, runScenario } from './office.js';

const newCustomer = { yearsWithMHPCO: 0 };
const regular = { yearsWithMHPCO: 1 };
const loyal = { yearsWithMHPCO: 5 };

describe('item premiums', () => {
  it('uses the price list for main items', () => {
    expect(itemsPremium([{ type: 'sword' }, { type: 'amulet' }, { type: 'staff' }, { type: 'potion' }])).toBe(280);
  });

  it('charges 25 G per single component', () => {
    expect(itemsPremium([{ type: 'rune' }, { type: 'moonstone' }])).toBe(50);
  });

  it('charges 60 G for a block of 3 alike components', () => {
    expect(itemsPremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(85);
  });

  it('does not build blocks from different components', () => {
    expect(itemsPremium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(75);
  });

  it('adds 50 % for cursed and 30 % for enchantment >= 5', () => {
    expect(itemsPremium([{ type: 'sword', cursed: true }])).toBe(150);
    expect(itemsPremium([{ type: 'sword', enchantment: 5 }])).toBe(130);
    expect(itemsPremium([{ type: 'sword', enchantment: 4 }])).toBe(100);
    expect(itemsPremium([{ type: 'sword', cursed: true, enchantment: 7 }])).toBe(180);
  });
});

describe('quote', () => {
  it('first insurance adds 10 % plus fee', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 3 }], newCustomer, 0)).toBe(115);
  });

  it('loyal customers get 20 % off', () => {
    expect(quotePremium([{ type: 'amulet' }], loyal, 0)).toBe(53);
  });

  it('follow-up contracts get 15 % off', () => {
    expect(quotePremium([{ type: 'sword' }], regular, 1)).toBe(90);
  });

  it('rounds up in the MHPCO favor', () => {
    expect(quotePremium([{ type: 'rune' }], regular, 1)).toBe(27); // 21.25 + 5
  });
});

describe('claims', () => {
  it('deducts 100 G per event and tracks the cap', () => {
    const policy = createPolicy([{ type: 'amulet' }]);
    expect(processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] })).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('pays nothing below the deductible', () => {
    const policy = createPolicy([{ type: 'potion' }]);
    expect(processClaim(policy, { cause: 'x', damages: [{ itemType: 'potion', amount: 80 }] }).payout).toBe(0);
  });

  it('reimburses 50 % for enchantment >= 8', () => {
    const policy = createPolicy([{ type: 'staff', enchantment: 8 }]);
    expect(processClaim(policy, { cause: 'x', damages: [{ itemType: 'staff', amount: 500 }] }).payout).toBe(150);
  });

  it('fully reimburses dragon material', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 9 }]);
    expect(processClaim(policy, { cause: 'x', damages: [{ itemType: 'sword', amount: 500 }] }).payout).toBe(400);
  });

  it('caps total payout at twice the insurance sum', () => {
    const policy = createPolicy([{ type: 'potion' }]);
    const claim = { cause: 'x', damages: [{ itemType: 'potion', amount: 400 }] };
    expect(processClaim(policy, claim)).toEqual({ payout: 300, remainingCap: 500 });
    expect(processClaim(policy, claim)).toEqual({ payout: 300, remainingCap: 200 });
    expect(processClaim(policy, claim)).toEqual({ payout: 200, remainingCap: 0 });
  });
});

describe('scenario', () => {
  const example2 = {
    customer: { yearsWithMHPCO: 5 },
    steps: [
      { op: 'quote' as const, items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
      { op: 'claim' as const, policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      { op: 'claim' as const, policy: 0, incident: { cause: 'spell', damages: [{ itemType: 'amulet', amount: 250 }] } },
    ],
  };
  const expected = {
    results: [{ premium: 53 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
  };

  it('runs steps in order', () => {
    expect(runScenario(example2)).toEqual(expected);
  });

  it('applies follow-up discount to later quotes', () => {
    const result = runScenario({
      customer: newCustomer,
      steps: [{ op: 'quote', items: [{ type: 'sword' }] }, { op: 'quote', items: [{ type: 'sword' }] }],
    });
    expect(result.results).toEqual([{ premium: 115 }, { premium: 90 }]);
  });

  it('works through the CLI', () => {
    const out = execFileSync('./claim-office', { input: JSON.stringify(example2) }).toString();
    expect(JSON.parse(out)).toEqual(expected);
  });
});
