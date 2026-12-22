import { describe, expect, it } from 'vitest';
import { Policy, insuranceSum, quotePremium, runScenario } from './claimOffice.js';

const newCustomer = { yearsWithMHPCO: 0 };
const loyalCustomer = { yearsWithMHPCO: 5 };

describe('quotePremium', () => {
  it('charges base premium with first insurance surcharge and fee', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 3 }], newCustomer, 0)).toBe(115);
  });

  it('applies follow-up contract discount', () => {
    expect(quotePremium([{ type: 'sword' }], newCustomer, 1)).toBe(90);
  });

  it('applies loyalty discount', () => {
    expect(quotePremium([{ type: 'amulet' }], loyalCustomer, 0)).toBe(58); // 60*.8*1.1=52.8 -> 53 +5
  });

  it('applies cursed and enchantment surcharges', () => {
    expect(quotePremium([{ type: 'staff', cursed: true, enchantment: 5 }], newCustomer, 1)).toBe(138); // 80*1.5*1.3*.85=132.6
  });

  it('prices blocks of 3 alike components at 60', () => {
    const runes = Array.from({ length: 4 }, () => ({ type: 'rune' }));
    expect(quotePremium(runes, newCustomer, 1)).toBe(78); // (60+25)*.85=72.25
  });

  it('does not form blocks from different components', () => {
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }];
    expect(quotePremium(items, newCustomer, 1)).toBe(69); // 75*.85=63.75
  });
});

describe('insuranceSum', () => {
  it('sums insured values', () => {
    expect(insuranceSum([{ type: 'sword' }, { type: 'potion' }, { type: 'rune' }])).toBe(1650);
  });
});

describe('Policy.claim', () => {
  it('subtracts the deductible per event and tracks the cap', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    expect(policy.claim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] })).toBe(100);
    expect(policy.remainingCap).toBe(1100);
  });

  it('pays nothing when damage is below the deductible', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    expect(policy.claim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 80 }] })).toBe(0);
  });

  it('reimburses highly enchanted items at 50%', () => {
    const policy = new Policy([{ type: 'staff', enchantment: 8 }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'staff', amount: 501 }] })).toBe(150);
  });

  it('fully reimburses dragon material even when highly enchanted', () => {
    const policy = new Policy([{ type: 'sword', material: 'dragon scale', enchantment: 9 }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'sword', amount: 500 }] })).toBe(400);
  });

  it('caps total payout at twice the insurance sum', () => {
    const policy = new Policy([{ type: 'potion' }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'potion', amount: 700 }] })).toBe(600);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'potion', amount: 700 }] })).toBe(200);
    expect(policy.remainingCap).toBe(0);
  });
});

describe('runScenario', () => {
  it('processes quote then claims', () => {
    const result = runScenario({
      customer: loyalCustomer,
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    });
    expect(result).toEqual({
      results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });
});
