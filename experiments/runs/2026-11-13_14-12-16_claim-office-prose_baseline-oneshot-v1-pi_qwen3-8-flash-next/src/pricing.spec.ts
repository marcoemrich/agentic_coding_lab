import { describe, expect, it } from 'vitest';
import type { InsuredItem } from './office.js';
import { basePremiumOf, insuredValueOf, isComponent, quotePremium } from './pricing.js';

function item(over: Partial<InsuredItem> & { type: string }): InsuredItem {
  return { material: 'steel', enchantment: 0, cursed: false, ...over };
}

const sword = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'sword', ...over });
const amulet = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'amulet', ...over });
const staff = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'staff', ...over });
const potion = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'potion', ...over });
const rune = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'rune', ...over });
const moonstone = (over: Partial<InsuredItem> = {}): InsuredItem =>
  item({ type: 'moonstone', ...over });

// Customer fresh to the office, first contract.
const newCustomer = { years: 0 };
const veteranCustomer = { years: 5 };

function premium(items: InsuredItem[], years = 0, contractIndex = 0): number {
  return quotePremium(items, years, contractIndex);
}

describe('price list', () => {
  it('insures main items at their listed values', () => {
    expect(insuredValueOf(sword())).toBe(1000);
    expect(insuredValueOf(amulet())).toBe(600);
    expect(insuredValueOf(staff())).toBe(800);
    expect(insuredValueOf(potion())).toBe(400);
  });

  it('insures components at 250 G', () => {
    expect(insuredValueOf(rune())).toBe(250);
    expect(insuredValueOf(moonstone())).toBe(250);
  });

  it('recognizes components', () => {
    expect(isComponent('rune')).toBe(true);
    expect(isComponent('moonstone')).toBe(true);
    expect(isComponent('sword')).toBe(false);
    expect(isComponent('staff')).toBe(false);
  });

  it('uses the listed base premiums', () => {
    expect(basePremiumOf(sword(), [sword()])).toBe(100);
    expect(basePremiumOf(amulet(), [amulet()])).toBe(60);
    expect(basePremiumOf(staff(), [staff()])).toBe(80);
    expect(basePremiumOf(potion(), [potion()])).toBe(40);
  });
});

describe('component building blocks', () => {
  it('charges 20 G base per component inside a full block of three', () => {
    const items = [rune(), rune(), rune()];
    expect(items.map((i) => basePremiumOf(i, items))).toEqual([20, 20, 20]);
  });

  it('bills a block of three alike components at 60 G base', () => {
    expect(premium([rune(), rune(), rune()])).toBe(71); // 60 * 1.10 + 5
  });

  it('bills leftover components at the regular 25 G', () => {
    const items = [rune(), rune(), rune(), rune()];
    expect(items.map((i) => basePremiumOf(i, items))).toEqual([20, 20, 20, 25]);
    // (60 + 25) * 1.10 + 5 = 98.5 → rounded in the MHPCO's favor
    expect(premium(items)).toBe(99);
  });

  it('does not form a block with fewer than three components', () => {
    expect(premium([rune(), rune()])).toBe(60); // 50 * 1.10 + 5
    expect(premium([moonstone()])).toBe(33); // 25 * 1.10 + 5 = 32.5 → 33
  });

  it('blocks only group components of the same type', () => {
    const items = [rune(), rune(), moonstone(), moonstone(), moonstone()];
    expect(premium(items)).toBe(126); // (50 + 60) * 1.10 + 5
  });

  it('handles several full blocks plus leftovers', () => {
    const items = [
      moonstone(), moonstone(), moonstone(),
      moonstone(), moonstone(), moonstone(),
      moonstone(),
    ];
    // 2 * 60 + 25 = 145 → 145 * 1.10 + 5 = 164.5 → 165
    expect(premium(items)).toBe(165);
  });

  it('applies risk surcharges to blocked components as well', () => {
    const items = [rune(), rune({ cursed: true }), rune()];
    // 20 + 30 + 20 = 70 → 70 * 1.10 + 5 = 82
    expect(premium(items)).toBe(82);
  });
});

describe('base premiums (no surcharges, no customer modifiers beyond the fee)', () => {
  it('quotes a plain sword at 115 G', () => {
    // 100 * 1.10 + 5
    expect(premium([sword()])).toBe(115);
  });

  it('quotes a plain amulet at 71 G', () => {
    expect(premium([amulet()])).toBe(71);
  });

  it('quotes a plain staff at 93 G', () => {
    expect(premium([staff()])).toBe(93);
  });

  it('quotes a plain potion at 49 G', () => {
    expect(premium([potion()])).toBe(49);
  });

  it('sums the premium over all items', () => {
    // (100 + 60 + 80 + 40) * 1.10 + 5 = 313
    expect(premium([sword(), amulet(), staff(), potion()])).toBe(313);
  });

  it('charges the 5 G processing fee even for an empty list', () => {
    expect(premium([])).toBe(5);
  });
});

describe('risk surcharges', () => {
  it('adds 50 % for cursed items', () => {
    // 100 * 1.50 * 1.10 + 5 = 170
    expect(premium([sword({ cursed: true })])).toBe(170);
  });

  it('adds 30 % for enchantment level 5 and above', () => {
    // 100 * 1.30 * 1.10 + 5 = 148
    expect(premium([sword({ enchantment: 5 })])).toBe(148);
    expect(premium([sword({ enchantment: 10 })])).toBe(148);
  });

  it('does not surcharge enchantment level 4', () => {
    expect(premium([sword({ enchantment: 4 })])).toBe(115);
    expect(premium([sword({ enchantment: 0 })])).toBe(115);
  });

  it('stacks cursed and high-enchantment surcharges', () => {
    // 100 * (1 + 0.50 + 0.30) * 1.10 + 5 = 203
    expect(premium([sword({ cursed: true, enchantment: 6 })])).toBe(203);
  });

  it('applies surcharges per item, not to the whole quote', () => {
    // (100 * 1.50 + 100) * 1.10 + 5 = 280
    expect(premium([sword({ cursed: true }), sword()])).toBe(280);
  });
});

describe('customer-level modifiers', () => {
  it('gives a 20 % loyalty discount after two years', () => {
    // 100 * 0.80 * 1.10 + 5 = 93
    expect(premium([sword()], veteranCustomer.years)).toBe(93);
    expect(premium([sword()], 2)).toBe(93);
  });

  it('gives no loyalty discount after one year', () => {
    expect(premium([sword()], 1)).toBe(115);
    expect(premium([sword()], 0)).toBe(115);
  });

  it('adds the 10 % initial assessment surcharge on the first insurance', () => {
    expect(premium([sword()], newCustomer.years, 0)).toBe(115); // 100 * 1.10 + 5
  });

  it('discounts every contract after the first by 15 %', () => {
    // 100 * 0.85 + 5 = 90
    expect(premium([sword()], 0, 1)).toBe(90);
    expect(premium([sword()], 0, 2)).toBe(90);
    expect(premium([sword()], 0, 7)).toBe(90);
  });

  it('combines loyalty and the repeat-contract discount', () => {
    // 100 * 0.80 * 0.85 + 5 = 73
    expect(premium([sword()], veteranCustomer.years, 1)).toBe(73);
  });

  it('combines loyalty and the first-contract surcharge', () => {
    // 100 * 0.80 * 1.10 + 5 = 93
    expect(premium([sword()], veteranCustomer.years, 0)).toBe(93);
  });
});

describe('rounding', () => {
  it('rounds up, in the MHPCO\'s favor, when a fraction remains', () => {
    // (60 + 25) * 1.10 + 5 = 98.5 → 99
    expect(premium([rune(), rune(), rune(), rune()])).toBe(99);
    // 25 * 1.10 + 5 = 32.5 → 33
    expect(premium([moonstone()])).toBe(33);
  });

  it('does not inflate an exact amount', () => {
    expect(premium([sword()])).toBe(115); // 115 exactly
    expect(premium([sword()], veteranCustomer.years, 1)).toBe(73); // 73 exactly
  });
});
