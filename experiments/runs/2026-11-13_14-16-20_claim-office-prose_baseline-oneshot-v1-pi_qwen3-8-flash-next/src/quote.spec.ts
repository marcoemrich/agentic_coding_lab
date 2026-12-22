import { describe, expect, it } from 'vitest';
import {
  componentGroupPremium,
  mainItemPremium,
  quotePremium,
  totalInsuredValue,
  toWholeG,
} from './quote.js';
import type { Customer, ItemSpec } from './types.js';

const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };
const LONG_CUSTOMER: Customer = { yearsWithMHPCO: 5 };

const sword = (overrides: Partial<ItemSpec> = {}): ItemSpec => ({
  type: 'sword',
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

describe('toWholeG', () => {
  it('rounds to whole G in the Office\'s favor (up)', () => {
    expect(toWholeG(52.8)).toBe(53);
    expect(toWholeG(110)).toBe(110);
    expect(toWholeG(214.5)).toBe(215);
  });
});

describe('totalInsuredValue', () => {
  it('sums the insurance values of all items', () => {
    const items = [sword(), sword({ type: 'amulet' }), { type: 'rune' }];
    expect(totalInsuredValue(items)).toBe(1000 + 600 + 250);
  });

  it('rejects unknown item types', () => {
    expect(() => totalInsuredValue([{ type: 'grimoire' }])).toThrow(/Unknown item type/);
  });
});

describe('mainItemPremium (per item, with risk surcharges)', () => {
  it('uses the base premium of the price list', () => {
    expect(mainItemPremium(sword())).toBe(100);
    expect(mainItemPremium(sword({ type: 'amulet' }))).toBe(60);
    expect(mainItemPremium(sword({ type: 'staff' }))).toBe(80);
    expect(mainItemPremium(sword({ type: 'potion' }))).toBe(40);
  });

  it('adds a 50% risk surcharge for cursed items', () => {
    expect(mainItemPremium(sword({ cursed: true }))).toBe(150);
  });

  it('adds a 30% risk surcharge for enchantment level >= 5', () => {
    expect(mainItemPremium(sword({ enchantment: 5 }))).toBe(130);
    expect(mainItemPremium(sword({ enchantment: 9 }))).toBe(130);
  });

  it('does not add the enchantment surcharge below level 5', () => {
    expect(mainItemPremium(sword({ enchantment: 4 }))).toBe(100);
  });

  it('compounds both surcharges when they both apply', () => {
    // 100 * 1.5 * 1.3 = 195
    expect(mainItemPremium(sword({ cursed: true, enchantment: 6 }))).toBe(195);
  });
});

describe('componentGroupPremium (3 alike components = 60 G block)', () => {
  it('prices a single loose component at 25 G', () => {
    expect(componentGroupPremium([{ type: 'rune' }])).toBe(25);
  });

  it('prices a block of 3 alike components at the special 60 G', () => {
    expect(componentGroupPremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(60);
  });

  it('prices 4 components as one block plus one loose (60 + 25)', () => {
    const items = [{ type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }];
    expect(componentGroupPremium(items)).toBe(85);
  });

  it('prices 7 components as two blocks plus one loose (60 + 60 + 25)', () => {
    const items = Array.from({ length: 7 }, () => ({ type: 'rune' }));
    expect(componentGroupPremium(items)).toBe(145);
  });

  it('adds the cursed surcharge to the group base premium', () => {
    // 3 cursed runes: 60 * 1.5 = 90
    const items = [{ type: 'rune', cursed: true }, { type: 'rune' }, { type: 'rune' }];
    expect(componentGroupPremium(items)).toBe(90);
  });

  it('adds the enchantment surcharge to the group base premium', () => {
    // 3 runes, one highly enchanted: 60 * 1.3 = 78
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune', enchantment: 5 }];
    expect(componentGroupPremium(items)).toBe(78);
  });
});

describe('quotePremium (contract level)', () => {
  it('first contract of a new customer: +10% initial assessment and 5 G fee', () => {
    // 100 * 1.1 = 110, + 5 = 115
    expect(quotePremium(NEW_CUSTOMER, [sword()], 0)).toBe(115);
  });

  it('cursed sword, new customer, first contract', () => {
    // 150 * 1.1 = 165, + 5 = 170
    expect(quotePremium(NEW_CUSTOMER, [sword({ cursed: true })], 0)).toBe(170);
  });

  it('highly enchanted sword, new customer, first contract', () => {
    // 130 * 1.1 = 143, + 5 = 148
    expect(quotePremium(NEW_CUSTOMER, [sword({ enchantment: 5 })], 0)).toBe(148);
  });

  it('cursed and highly enchanted sword compounds, rounded in the Office\'s favor', () => {
    // 195 * 1.1 = 214.5 -> 215, + 5 = 220
    expect(quotePremium(NEW_CUSTOMER, [sword({ cursed: true, enchantment: 6 })], 0)).toBe(220);
  });

  it('long-standing customer (>= 2 years) gets a 20% loyalty discount', () => {
    // 60 * 0.8 = 48, * 1.1 = 52.8 -> 53, + 5 = 58
    expect(quotePremium(LONG_CUSTOMER, [sword({ type: 'amulet' })], 0)).toBe(58);
  });

  it('loyalty discount applies exactly at 2 years', () => {
    expect(quotePremium({ yearsWithMHPCO: 2 }, [sword({ type: 'amulet' })], 0)).toBe(58);
  });

  it('no loyalty discount at 1 year', () => {
    // 60 * 1.1 = 66, + 5 = 71
    expect(quotePremium({ yearsWithMHPCO: 1 }, [sword({ type: 'amulet' })], 0)).toBe(71);
  });

  it('contracts after the first carry a 15% discount', () => {
    // 60 * 0.85 = 51, + 5 = 56
    expect(quotePremium(NEW_CUSTOMER, [sword({ type: 'amulet' })], 1)).toBe(56);
  });

  it('loyalty and the subsequent-contract discount stack', () => {
    // 60 * 0.8 = 48, * 0.85 = 40.8 -> 41, + 5 = 46
    expect(quotePremium(LONG_CUSTOMER, [sword({ type: 'amulet' })], 1)).toBe(46);
  });

  it('sums premiums over mixed main items', () => {
    // (100 + 40) * 1.1 = 154, + 5 = 159
    expect(quotePremium(NEW_CUSTOMER, [sword(), sword({ type: 'potion' })], 0)).toBe(159);
  });

  it('prices components as blocks of three', () => {
    expect(quotePremium(NEW_CUSTOMER, [{ type: 'rune' }], 0)).toBe(33); // 25 * 1.1 = 27.5 -> 28, + 5
    expect(quotePremium(NEW_CUSTOMER, [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 0)).toBe(71); // 60 * 1.1 = 66, + 5
    expect(quotePremium(NEW_CUSTOMER, [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 0)).toBe(99); // 85 * 1.1 = 93.5 -> 94, + 5
    expect(quotePremium(NEW_CUSTOMER, [{ type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }], 0)).toBe(126); // 110 * 1.1 = 121, + 5
  });

  it('does not bundle blocks across different component types', () => {
    // 2 runes + 2 moonstones: no full block of 3 alike -> 25 * 4 = 100
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }, { type: 'moonstone' }];
    expect(quotePremium(NEW_CUSTOMER, items, 0)).toBe(115); // 100 * 1.1 = 110, + 5
  });

  it('an empty list is still quoted (fee only, no items)', () => {
    expect(quotePremium(NEW_CUSTOMER, [], 0)).toBe(5);
  });
});
