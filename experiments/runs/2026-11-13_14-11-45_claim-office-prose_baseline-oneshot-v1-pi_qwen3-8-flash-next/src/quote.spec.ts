import { describe, expect, it } from 'vitest';
import {
  createPolicy,
  quotePremium,
  runScenario,
  totalInsuranceSum,
  type Customer,
  type Item,
} from './claim-office.js';

const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };
const LOYAL_CUSTOMER: Customer = { yearsWithMHPCO: 3 };
const YOUNG_CUSTOMER: Customer = { yearsWithMHPCO: 1 };

const sword = (over: Partial<Item> = {}): Item => ({
  type: 'sword',
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...over,
});

describe('quotePremium', () => {
  it('quotes a plain sword for a new customer (first policy surcharge + fee)', () => {
    // 100 * 1.10 + 5 = 115
    expect(quotePremium([sword()], NEW_CUSTOMER, 0)).toBe(115);
  });

  it('quotes all four main item types on one policy', () => {
    // (100 + 60 + 80 + 40) * 1.10 + 5 = 313
    const items = [sword(), { type: 'amulet' }, { type: 'staff' }, { type: 'potion' }];
    expect(quotePremium(items, NEW_CUSTOMER, 0)).toBe(313);
  });

  it('insures a single component at 25 G base premium', () => {
    // 25 * 1.10 + 5 = 32.5 -> 33 (rounded in MHPCO's favor)
    expect(quotePremium([{ type: 'rune' }], NEW_CUSTOMER, 0)).toBe(33);
  });

  it('applies the special block premium for 3 alike components', () => {
    // 60 * 1.10 + 5 = 71
    expect(quotePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }], NEW_CUSTOMER, 0)).toBe(71);
  });

  it('prices 5 alike components as one block plus two singles', () => {
    // (60 + 25 + 25) * 1.10 + 5 = 126
    const runes = Array.from({ length: 5 }, () => ({ type: 'rune' as const }));
    expect(quotePremium(runes, NEW_CUSTOMER, 0)).toBe(126);
  });

  it('does not combine components of different types into a block', () => {
    // (60 + 25 + 25) * 1.10 + 5 = 126
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }, { type: 'moonstone' }];
    expect(quotePremium(items, NEW_CUSTOMER, 0)).toBe(126);
  });

  it('prices 4 alike components as one block plus one single', () => {
    // (60 + 25) * 1.10 + 5 = 96.5 -> 97
    const runes = Array.from({ length: 4 }, () => ({ type: 'rune' as const }));
    expect(quotePremium(runes, NEW_CUSTOMER, 0)).toBe(97);
  });

  it('adds a 50 % risk surcharge for cursed items', () => {
    // 100 * 1.50 * 1.10 + 5 = 170
    expect(quotePremium([sword({ cursed: true })], NEW_CUSTOMER, 0)).toBe(170);
  });

  it('adds a 30 % risk surcharge at enchantment level 5', () => {
    // 60 * 1.30 * 1.10 + 5 = 90.8 -> 91
    expect(quotePremium([{ type: 'amulet', enchantment: 5 }], NEW_CUSTOMER, 0)).toBe(91);
  });

  it('does not surcharge enchantment levels below 5', () => {
    // 100 * 1.10 + 5 = 115
    expect(quotePremium([sword({ enchantment: 4 })], NEW_CUSTOMER, 0)).toBe(115);
  });

  it('stacks cursed and enchantment surcharges', () => {
    // 100 * (1.50 + 0.30) * 1.10 + 5 = 203
    expect(quotePremium([sword({ cursed: true, enchantment: 6 })], NEW_CUSTOMER, 0)).toBe(203);
  });

  it('rounds surcharged component premiums up in the MHPCO favor', () => {
    // ceil(25 * 1.50) = 38; 38 * 1.10 + 5 = 46.8 -> 47
    expect(quotePremium([{ type: 'rune', cursed: true }], NEW_CUSTOMER, 0)).toBe(47);
  });

  it('rounds the final premium up in the MHPCO favor', () => {
    // (60 + 25) * 1.10 + 5 = 98.5 -> 99
    expect(quotePremium([{ type: 'amulet' }, { type: 'rune' }], NEW_CUSTOMER, 0)).toBe(99);
  });

  it('grants a 20 % loyalty discount to customers with 2+ years', () => {
    // 100 * 1.10 * 0.80 + 5 = 93
    expect(quotePremium([sword()], LOYAL_CUSTOMER, 0)).toBe(93);
  });

  it('applies the loyalty discount exactly at 2 years', () => {
    expect(quotePremium([sword()], { yearsWithMHPCO: 2 }, 0)).toBe(93);
  });

  it('withholds the loyalty discount at 1 year', () => {
    expect(quotePremium([sword()], YOUNG_CUSTOMER, 0)).toBe(115);
  });

  it('grants a 15 % discount on the second contract', () => {
    // 100 * 0.85 + 5 = 90
    expect(quotePremium([sword()], NEW_CUSTOMER, 1)).toBe(90);
  });

  it('grants the 15 % discount on every contract after the first', () => {
    // 100 * 0.85 + 5 = 90
    expect(quotePremium([sword()], NEW_CUSTOMER, 2)).toBe(90);
    expect(quotePremium([sword()], NEW_CUSTOMER, 7)).toBe(90);
  });

  it('combines the later-contract discount with the loyalty discount', () => {
    // 100 * 0.85 * 0.80 + 5 = 73
    expect(quotePremium([sword()], LOYAL_CUSTOMER, 1)).toBe(73);
  });

  it('combines first-policy surcharge with the loyalty discount', () => {
    // 100 * 1.10 * 0.80 + 5 = 93
    expect(quotePremium([sword()], LOYAL_CUSTOMER, 0)).toBe(93);
  });
});

describe('totalInsuranceSum', () => {
  it('sums main item values and component values', () => {
    const items = [sword(), { type: 'amulet' }, { type: 'rune' }, { type: 'moonstone' }];
    // 1000 + 600 + 250 + 250
    expect(totalInsuranceSum(items)).toBe(2100);
  });
});

describe('createPolicy', () => {
  it('caps a policy at twice the insurance sum', () => {
    expect(createPolicy([sword()]).remainingCap).toBe(2000);
    expect(createPolicy([{ type: 'potion' }]).remainingCap).toBe(800);
    expect(createPolicy([{ type: 'rune' }, { type: 'rune' }]).remainingCap).toBe(500);
  });
});

describe('runScenario (quotes)', () => {
  it('numbers contracts in the order the quote steps appear', () => {
    const results = runScenario(NEW_CUSTOMER, [
      { op: 'quote', items: [sword()] },
      { op: 'quote', items: [sword()] },
      { op: 'quote', items: [sword()] },
    ]);
    // first: 115, then 15 % off: 90, 90
    expect(results).toEqual([{ premium: 115 }, { premium: 90 }, { premium: 90 }]);
  });

  it('keeps a loyal customer on the first-policy surcharge for their first quote', () => {
    const results = runScenario(LOYAL_CUSTOMER, [{ op: 'quote', items: [sword()] }]);
    expect(results).toEqual([{ premium: 93 }]);
  });
});
