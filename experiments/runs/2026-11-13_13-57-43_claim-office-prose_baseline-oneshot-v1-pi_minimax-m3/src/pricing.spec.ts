import { describe, expect, it } from 'vitest';

import {
  BLOCK_BASE_PREMIUM,
  PROCESSING_FEE,
  basePremiumsForItems,
  ceilMoney,
  customerFactor,
  isFirstInsurance,
  quote,
  riskFactor,
} from './pricing.js';
import type { Customer, Item } from './types.js';

const newCustomer: Customer = { yearsWithMHPCO: 0 };
const loyalCustomer: Customer = { yearsWithMHPCO: 5 };

describe('price list', () => {
  it('prices a sword at 1000 G insured and 100 G base premium', () => {
    const { premium, insuranceSum } = quote([{ type: 'sword' }], newCustomer, 1);
    expect(insuranceSum).toBe(1000);
    // 100 G base, +10 % initial assessment, + 5 G processing fee
    expect(premium).toBe(ceilMoney(100 * 1.1) + PROCESSING_FEE);
  });

  it('prices an amulet at 600 G insured and 60 G base premium', () => {
    const { premium, insuranceSum } = quote([{ type: 'amulet' }], newCustomer, 1);
    expect(insuranceSum).toBe(600);
    expect(premium).toBe(ceilMoney(60 * 1.1) + PROCESSING_FEE);
  });

  it('prices a staff at 800 G insured and 80 G base premium', () => {
    const { premium, insuranceSum } = quote([{ type: 'staff' }], newCustomer, 1);
    expect(insuranceSum).toBe(800);
    expect(premium).toBe(ceilMoney(80 * 1.1) + PROCESSING_FEE);
  });

  it('prices a potion at 400 G insured and 40 G base premium', () => {
    const { premium, insuranceSum } = quote([{ type: 'potion' }], newCustomer, 1);
    expect(insuranceSum).toBe(400);
    expect(premium).toBe(ceilMoney(40 * 1.1) + PROCESSING_FEE);
  });

  it('insures components for 250 G each with a base premium of 25 G', () => {
    const { premium, insuranceSum } = quote([{ type: 'rune' }], newCustomer, 1);
    expect(insuranceSum).toBe(250);
    expect(premium).toBe(ceilMoney(25 * 1.1) + PROCESSING_FEE);
  });
});

describe('building blocks of components', () => {
  it('gives 3 alike components the special block premium of 60 G', () => {
    const items: Item[] = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }];
    expect(basePremiumsForItems(items).reduce((a, b) => a + b, 0)).toBe(BLOCK_BASE_PREMIUM);
  });

  it('prices 6 alike components as two blocks', () => {
    const items: Item[] = Array.from({ length: 6 }, () => ({ type: 'moonstone' }));
    expect(basePremiumsForItems(items).reduce((a, b) => a + b, 0)).toBe(2 * BLOCK_BASE_PREMIUM);
  });

  it('prices leftovers individually', () => {
    const items: Item[] = Array.from({ length: 4 }, () => ({ type: 'rune' }));
    expect(basePremiumsForItems(items).reduce((a, b) => a + b, 0)).toBe(BLOCK_BASE_PREMIUM + 25);
  });

  it('does not mix different component types into one block', () => {
    const items: Item[] = [
      { type: 'rune' },
      { type: 'rune' },
      { type: 'moonstone' },
    ];
    expect(basePremiumsForItems(items).reduce((a, b) => a + b, 0)).toBe(75);
  });

  it('keeps the insured value of 250 G per component', () => {
    const items: Item[] = Array.from({ length: 3 }, () => ({ type: 'rune' }));
    const { insuranceSum } = quote(items, newCustomer, 1);
    expect(insuranceSum).toBe(750);
  });
});

describe('risk surcharges', () => {
  it('adds 50 % for cursed items', () => {
    expect(riskFactor({ type: 'sword', cursed: true })).toBeCloseTo(1.5);
  });

  it('adds 30 % for items with enchantment level 5 or more', () => {
    expect(riskFactor({ type: 'sword', enchantment: 5 })).toBeCloseTo(1.3);
    expect(riskFactor({ type: 'sword', enchantment: 4 })).toBeCloseTo(1);
  });

  it('combines cursed and enchanted surcharges', () => {
    expect(riskFactor({ type: 'sword', cursed: true, enchantment: 9 })).toBeCloseTo(1.8);
  });

  it('applies the surcharge to the item premium', () => {
    const { premium } = quote([{ type: 'sword', cursed: true }], newCustomer, 1);
    expect(premium).toBe(ceilMoney(100 * 1.5 * 1.1) + PROCESSING_FEE);
  });
});

describe('customer modifiers', () => {
  it('gives loyal customers a 20 % discount', () => {
    expect(customerFactor(loyalCustomer, 1)).toBeCloseTo(0.8);
  });

  it('does not give the loyalty discount after only one year', () => {
    expect(customerFactor({ yearsWithMHPCO: 1 }, 1)).toBeCloseTo(1);
  });

  it('charges an initial assessment on a first insurance', () => {
    expect(isFirstInsurance(newCustomer, 1)).toBe(true);
    expect(customerFactor(newCustomer, 1)).toBeCloseTo(1.1);
  });

  it('does not charge an initial assessment for an established customer', () => {
    expect(isFirstInsurance(loyalCustomer, 1)).toBe(false);
    expect(customerFactor(loyalCustomer, 1)).toBeCloseTo(0.8);
  });

  it('discounts every contract after the first one', () => {
    expect(customerFactor(newCustomer, 2)).toBeCloseTo(0.85);
    expect(customerFactor(newCustomer, 3)).toBeCloseTo(0.85);
  });

  it('adds the processing fee to every premium', () => {
    const { premium } = quote([{ type: 'potion' }], newCustomer, 1);
    expect(premium).toBe(Math.ceil(40 * 1.1) + 5);
  });
});

describe('rounding', () => {
  it('rounds the premium up in the MHPCO favour', () => {
    // 60 G base * 0.8 (loyal) = 48 G, + 5 G fee
    const { premium } = quote([{ type: 'amulet' }], loyalCustomer, 1);
    expect(Number.isInteger(premium)).toBe(true);
    expect(premium).toBe(53);
  });
});

describe('whole quotes', () => {
  it('quotes a mixed list of items', () => {
    const items: Item[] = [
      { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
      { type: 'rune' },
      { type: 'rune' },
      { type: 'rune' },
      { type: 'moonstone', enchantment: 6 },
    ];
    const { premium, insuranceSum } = quote(items, newCustomer, 1);
    // bases: 100 (sword) + 60 (rune block) + 25 (moonstone) = 185
    // risk:   100 * 1.0 + 3 * 20 * 1.0 + 25 * 1.3 = 100 + 60 + 32.5
    expect(premium).toBe(ceilMoney((100 + 60 + 32.5) * 1.1) + PROCESSING_FEE);
    expect(insuranceSum).toBe(1000 + 3 * 250 + 250);
  });
});
