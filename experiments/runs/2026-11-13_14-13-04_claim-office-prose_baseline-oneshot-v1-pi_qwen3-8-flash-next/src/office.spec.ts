import { describe, expect, it } from 'vitest';
import {
  basePremium,
  createPolicy,
  insuranceSum,
  processClaim,
  processScenario,
  quotePremium,
  type Item,
  type Scenario,
} from './office.js';

const sword: Item = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };
const amulet: Item = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
const staff: Item = { type: 'staff', material: 'wood', enchantment: 1, cursed: false };
const potion: Item = { type: 'potion', material: 'glass', cursed: false };
const rune: Item = { type: 'rune', cursed: false };
const moonstone: Item = { type: 'moonstone', cursed: false };

describe('insurance sum', () => {
  it('uses the MHPCO price list for main items', () => {
    expect(insuranceSum([sword])).toBe(1000);
    expect(insuranceSum([amulet])).toBe(600);
    expect(insuranceSum([staff])).toBe(800);
    expect(insuranceSum([potion])).toBe(400);
  });

  it('insures components at 250 G each', () => {
    expect(insuranceSum([rune, moonstone])).toBe(500);
  });

  it('rejects unknown item types', () => {
    expect(() => insuranceSum([{ type: 'grimoire' }])).toThrow(/Unknown item type/);
  });
});

describe('base premium (no surcharges)', () => {
  it('uses the price list for main items', () => {
    expect(basePremium([sword])).toBe(100);
    expect(basePremium([amulet])).toBe(60);
    expect(basePremium([staff])).toBe(80);
    expect(basePremium([potion])).toBe(40);
  });

  it('prices components at 25 G each', () => {
    expect(basePremium([rune])).toBe(25);
    expect(basePremium([rune, rune])).toBe(50);
    expect(basePremium([rune, moonstone])).toBe(50);
  });

  it('prices a building block of 3 alike components at 60 G', () => {
    expect(basePremium([rune, rune, rune])).toBe(60);
    expect(basePremium([moonstone, moonstone, moonstone])).toBe(60);
  });

  it('prices 4 alike components as one block plus a single', () => {
    expect(basePremium([rune, rune, rune, rune])).toBe(85);
  });

  it('prices 5 alike components as one block plus two singles', () => {
    expect(basePremium([rune, rune, rune, rune, rune])).toBe(110);
  });

  it('prices 6 alike components as two blocks', () => {
    expect(basePremium([rune, rune, rune, rune, rune, rune])).toBe(120);
  });

  it('does not mix different component types into one block', () => {
    expect(basePremium([rune, rune, moonstone])).toBe(75);
  });
});

describe('base premium (risk surcharges)', () => {
  it('adds a 50 % surcharge to cursed items', () => {
    expect(basePremium([{ ...sword, cursed: true }])).toBe(150);
    expect(basePremium([{ ...amulet, cursed: true }])).toBe(90);
  });

  it('adds a 30 % surcharge to highly enchanted items (enchantment >= 5)', () => {
    expect(basePremium([{ ...amulet, enchantment: 5 }])).toBe(78);
    expect(basePremium([{ ...amulet, enchantment: 4 }])).toBe(60);
  });

  it('compounds the surcharges for cursed, highly enchanted items', () => {
    expect(basePremium([{ ...sword, cursed: true, enchantment: 6 }])).toBe(195);
  });

  it('applies surcharges per component, rounded up in the office favor', () => {
    expect(basePremium([{ ...rune, cursed: true }])).toBe(38); // 25 * 1.5 = 37.5
    expect(basePremium([{ ...rune, enchantment: 5 }])).toBe(33); // 25 * 1.3 = 32.5
    expect(basePremium([{ ...rune, cursed: true, enchantment: 5 }])).toBe(49); // 25 * 1.95 = 48.75
  });
});

describe('quotePremium', () => {
  it('adds a 10 % initial assessment surcharge to a first contract (plus 5 G fee)', () => {
    expect(quotePremium([sword], 0, 1)).toBe(115); // 100 * 1.1 = 110, + 5
    expect(quotePremium([amulet], 0, 1)).toBe(71); // 66, + 5
    expect(quotePremium([staff], 0, 1)).toBe(93); // 88, + 5
    expect(quotePremium([potion], 0, 1)).toBe(49); // 44, + 5
  });

  it('gives long-standing customers (>= 2 years) a 20 % loyalty discount', () => {
    expect(quotePremium([sword], 2, 1)).toBe(93); // 100 * 0.8 * 1.1 = 88, + 5
    expect(quotePremium([sword], 1, 1)).toBe(115); // 1 year: no loyalty discount
  });

  it('gives a 15 % discount on the contract after the first', () => {
    expect(quotePremium([sword], 0, 2)).toBe(90); // 100 * 0.85 = 85, + 5
  });

  it('compounds the 15 % discount per contract after the first', () => {
    expect(quotePremium([sword], 0, 3)).toBe(78); // 100 * 0.85^2 = 72.25 -> 73, + 5
  });

  it('combines loyalty discount with contract discounts', () => {
    expect(quotePremium([sword], 5, 2)).toBe(73); // 100 * 0.8 * 0.85 = 68, + 5
  });

  it('rounds the premium up to whole G in the office favor before the fee', () => {
    // potion + single rune: base 65, first contract: 65 * 1.1 = 71.5 -> 72, + 5 = 77
    expect(quotePremium([potion, rune], 0, 1)).toBe(77);
  });

  it('applies surcharges and customer modifiers together', () => {
    // cursed sword: 150 * 1.1 = 165, + 5 = 170
    expect(quotePremium([{ ...sword, cursed: true }], 0, 1)).toBe(170);
    // cursed sword, loyal customer: 150 * 0.8 * 1.1 = 132, + 5 = 137
    expect(quotePremium([{ ...sword, cursed: true }], 3, 1)).toBe(137);
    // highly enchanted amulet: 60 * 1.3 * 1.1 = 85.8 -> 86, + 5 = 91
    expect(quotePremium([{ ...amulet, enchantment: 9 }], 0, 1)).toBe(91);
  });
});

describe('processClaim', () => {
  it('reimburses normal damage in full, minus the 100 G deductible', () => {
    const policy = createPolicy([amulet]); // cap 1200
    expect(processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] }))
      .toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = createPolicy([amulet]);
    expect(processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 80 }] }))
      .toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('applies the deductible once per incident over all its damages', () => {
    const policy = createPolicy([amulet]);
    expect(
      processClaim(policy, {
        cause: 'spell mishap',
        damages: [
          { itemType: 'amulet', amount: 200 },
          { itemType: 'amulet', amount: 150 },
        ],
      }),
    ).toEqual({ payout: 250, remainingCap: 950 });
  });

  it('reimburses damage to highly enchanted items (>= 8) at 50 %', () => {
    const policy = createPolicy([{ type: 'amulet', material: 'silver', enchantment: 8 }]);
    // 200 * 50 % = 100, - 100 deductible = 0
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] }),
    ).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('rounds 50 % reimbursement down in the office favor', () => {
    const policy = createPolicy([{ type: 'amulet', material: 'silver', enchantment: 8 }]);
    // 205 * 50 % = 102.5 -> 102, - 100 deductible = 2
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 205 }] }),
    ).toEqual({ payout: 2, remainingCap: 1198 });
  });

  it('fully reimburses damage to items made of dragon material', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 9 }]);
    // dragon beats the 50 % rule, even for enchantment >= 8: 200 - 100 = 100
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] }),
    ).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it('ignores damage to item types not on the policy', () => {
    const policy = createPolicy([amulet]);
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'staff', amount: 500 }] }),
    ).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('caps the total payout per policy at twice the insurance sum', () => {
    const policy = createPolicy([amulet]); // cap 1200
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 1500 }] }),
    ).toEqual({ payout: 1200, remainingCap: 0 });
    expect(
      processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] }),
    ).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('shares the cap across incidents', () => {
    const policy = createPolicy([amulet]); // cap 1200
    processClaim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 700 }] }); // 600 paid
    expect(
      processClaim(policy, { cause: 'ice', damages: [{ itemType: 'amulet', amount: 700 }] }),
    ).toEqual({ payout: 600, remainingCap: 0 });
  });
});

describe('processScenario', () => {
  it('processes a quote-only scenario', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [sword] }],
    };
    expect(processScenario(scenario)).toEqual([{ premium: 115 }]);
  });

  it('tracks policies by quote step index and contract number', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [amulet] }, // step 0, 1st contract
        { op: 'quote', items: [sword] }, // step 1, 2nd contract
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };
    expect(processScenario(scenario)).toEqual([
      { premium: 71 }, // 60 * 1.1 = 66, + 5
      { premium: 90 }, // 100 * 0.85 = 85, + 5
      { payout: 100, remainingCap: 1100 },
      { payout: 400, remainingCap: 1600 }, // 500 - 100, sword cap 2000
    ]);
  });

  it('matches the prompt example (loyal customer, amulet, two claims)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [amulet] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    };
    expect(processScenario(scenario)).toEqual([
      { premium: 58 }, // 60 * 0.8 * 1.1 = 52.8 -> 53, + 5
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('keeps results aligned with the input steps', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [rune, rune, rune] },
        { op: 'quote', items: [potion] },
        {
          op: 'claim',
          policy: 1,
          incident: { cause: 'spilled', damages: [{ itemType: 'potion', amount: 300 }] },
        },
      ],
    };
    expect(processScenario(scenario)).toEqual([
      { premium: 71 }, // 60 * 1.1 = 66, + 5
      { premium: 39 }, // 2nd contract: 40 * 0.85 = 34, + 5
      { payout: 200, remainingCap: 600 }, // 300 - 100, potion cap 800
    ]);
  });
});
