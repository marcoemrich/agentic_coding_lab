import { describe, expect, it } from 'vitest';
import { quotePremium } from './premium.js';

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };
const LOYAL_CUSTOMER = { yearsWithMHPCO: 5 };

describe('quote premium', () => {
  it('adds the processing fee to a plain first contract', () => {
    expect(quotePremium([{ type: 'sword' }], NEW_CUSTOMER, 0)).toBe(115);
  });

  it('adds the initial assessment surcharge of 10 % for the first contract', () => {
    expect(quotePremium([{ type: 'amulet' }], NEW_CUSTOMER, 0)).toBe(71);
  });

  it('grants the loyalty discount from the second year on', () => {
    expect(quotePremium([{ type: 'sword' }], LOYAL_CUSTOMER, 0)).toBe(93);
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 1 }, 0)).toBe(115);
  });

  it('discounts every contract after the first one by 15 %', () => {
    expect(quotePremium([{ type: 'sword' }], NEW_CUSTOMER, 1)).toBe(90);
    expect(quotePremium([{ type: 'sword' }], LOYAL_CUSTOMER, 1)).toBe(73);
  });

  it('surcharges cursed items by 50 %', () => {
    expect(quotePremium([{ type: 'sword', cursed: true }], NEW_CUSTOMER, 0)).toBe(170);
  });

  it('surcharges highly enchanted items by 30 %', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 5 }], NEW_CUSTOMER, 0)).toBe(148);
    expect(quotePremium([{ type: 'sword', enchantment: 4 }], NEW_CUSTOMER, 0)).toBe(115);
  });

  it('combines both risk surcharges', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, enchantment: 6 }], NEW_CUSTOMER, 0)).toBe(220);
  });

  it('uses the building block price for three alike components', () => {
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }];
    expect(quotePremium(items, NEW_CUSTOMER, 0)).toBe(71);
  });

  it('rounds in the favour of the MHPCO', () => {
    expect(quotePremium([{ type: 'potion' }], LOYAL_CUSTOMER, 0)).toBe(41);
  });

  it('sums the premiums of all items', () => {
    const items = [{ type: 'sword' }, { type: 'amulet' }];
    expect(quotePremium(items, NEW_CUSTOMER, 0)).toBe(181);
  });
});
