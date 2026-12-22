import { describe, expect, it } from 'vitest';
import type { Item } from './items';
import { quotePremium, type QuoteContext } from './quote';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const times = (count: number, type: string, overrides: Partial<Item> = {}): Item[] =>
  Array.from({ length: count }, () => item(type, overrides));

/** A customer without any history: first insurance, no loyalty discount. */
const newCustomer: QuoteContext = { yearsWithMHPCO: 0, previousContracts: 0 };

describe('quotePremium', () => {
  describe('price list', () => {
    it.each([
      ['sword', 115], // 100 + 10 % + 5
      ['staff', 93], // 80 + 10 % + 5
      ['amulet', 71], // 60 + 10 % + 5
      ['potion', 49], // 40 + 10 % + 5
      ['rune', 33], // 25 + 10 % = 27.5, rounded up to 28, + 5
      ['moonstone', 33],
    ])('quotes a single %s as a first insurance at %i G', (type, premium) => {
      expect(quotePremium([item(type)], newCustomer)).toBe(premium);
    });

    it('sums the base premiums of all items', () => {
      // (100 + 60 + 80 + 40) + 10 % = 308, + 5
      const items = [item('sword'), item('amulet'), item('staff'), item('potion')];
      expect(quotePremium(items, newCustomer)).toBe(313);
    });

    it('insures item types that are not main items as components', () => {
      expect(quotePremium([item('dragon scale')], newCustomer)).toBe(33);
    });

    it('recognises item types regardless of case', () => {
      expect(quotePremium([item('Sword')], newCustomer)).toBe(115);
    });

    it('charges only the processing fee when nothing is insured', () => {
      expect(quotePremium([], newCustomer)).toBe(5);
    });
  });

  describe('building blocks of components', () => {
    it('offers 3 alike components at the block premium', () => {
      // 60 + 10 % = 66, + 5
      expect(quotePremium(times(3, 'rune'), newCustomer)).toBe(71);
    });

    it('charges 2 alike components individually', () => {
      // 50 + 10 % = 55, + 5
      expect(quotePremium(times(2, 'rune'), newCustomer)).toBe(60);
    });

    it('does not combine different components into a block', () => {
      // 75 + 10 % = 82.5, rounded up to 83, + 5
      expect(quotePremium([...times(2, 'rune'), item('moonstone')], newCustomer)).toBe(88);
    });

    it('charges components beyond a full block individually', () => {
      // (60 + 25) + 10 % = 93.5, rounded up to 94, + 5
      expect(quotePremium(times(4, 'rune'), newCustomer)).toBe(99);
    });

    it('forms several blocks of the same component', () => {
      // 120 + 10 % = 132, + 5
      expect(quotePremium(times(6, 'rune'), newCustomer)).toBe(137);
    });

    it('forms separate blocks per component type', () => {
      expect(quotePremium([...times(3, 'rune'), ...times(3, 'moonstone')], newCustomer)).toBe(137);
    });

    it('forms blocks regardless of the order of the items', () => {
      const items = [item('rune'), item('moonstone'), item('rune'), item('sword'), item('rune')];
      // (100 + 60 + 25) + 10 % = 203.5, rounded up to 204, + 5
      expect(quotePremium(items, newCustomer)).toBe(209);
    });

    it('does not form blocks of main items', () => {
      // 300 + 10 % = 330, + 5
      expect(quotePremium(times(3, 'sword'), newCustomer)).toBe(335);
    });

    it('applies risk surcharges to the block share of a component', () => {
      // (20 + 50 %) + 20 + 20 = 70, + 10 % = 77, + 5
      const items = [item('rune', { cursed: true }), ...times(2, 'rune')];
      expect(quotePremium(items, newCustomer)).toBe(82);
    });

    it('keeps the riskiest components out of the block, whatever their position', () => {
      // 60 + (25 + 50 %) = 97.5, + 10 % = 107.25, rounded up to 108, + 5
      const cursedFirst = [item('rune', { cursed: true }), ...times(3, 'rune')];
      const cursedLast = [...times(3, 'rune'), item('rune', { cursed: true })];
      expect(quotePremium(cursedFirst, newCustomer)).toBe(113);
      expect(quotePremium(cursedLast, newCustomer)).toBe(113);
    });
  });

  describe('risk surcharges', () => {
    it('adds 50 % for a cursed item', () => {
      // 150 + 10 % = 165, + 5
      expect(quotePremium([item('sword', { cursed: true })], newCustomer)).toBe(170);
    });

    it('adds 30 % for an item of enchantment level 5', () => {
      // 130 + 10 % = 143, + 5
      expect(quotePremium([item('sword', { enchantment: 5 })], newCustomer)).toBe(148);
    });

    it('adds 30 % for an item above enchantment level 5', () => {
      expect(quotePremium([item('sword', { enchantment: 9 })], newCustomer)).toBe(148);
    });

    it('adds no surcharge for an item of enchantment level 4', () => {
      expect(quotePremium([item('sword', { enchantment: 4 })], newCustomer)).toBe(115);
    });

    it('compounds both surcharges for a cursed, highly enchanted item', () => {
      // 100 * 1.5 * 1.3 = 195, + 10 % = 214.5, rounded up to 215, + 5
      expect(quotePremium([item('sword', { cursed: true, enchantment: 5 })], newCustomer)).toBe(220);
    });

    it('surcharges only the risky item itself', () => {
      // (150 + 60) + 10 % = 231, + 5
      expect(quotePremium([item('sword', { cursed: true }), item('amulet')], newCustomer)).toBe(236);
    });
  });

  describe('customer modifiers', () => {
    it('grants the 20 % loyalty discount from 2 years with the MHPCO', () => {
      // 100 - 20 % = 80, + 10 % = 88, + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(93);
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 30, previousContracts: 0 })).toBe(93);
    });

    it('grants no loyalty discount below 2 years with the MHPCO', () => {
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 1, previousContracts: 0 })).toBe(115);
    });

    it('grants 15 % discount on a contract after the first, instead of the initial assessment surcharge', () => {
      // 100 - 15 % = 85, + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 0, previousContracts: 1 })).toBe(90);
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 0, previousContracts: 7 })).toBe(90);
    });

    it('combines loyalty and follow-up contract discounts', () => {
      // 100 - 20 % = 80, - 15 % = 68, + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, previousContracts: 1 })).toBe(73);
    });
  });

  describe('rounding', () => {
    it('rounds up in the favor of the MHPCO', () => {
      // 60 - 20 % = 48, + 10 % = 52.8, rounded up to 53, + 5
      expect(quotePremium([item('amulet')], { yearsWithMHPCO: 5, previousContracts: 0 })).toBe(58);
    });

    it('rounds the total premium once rather than every item', () => {
      // 50 + 10 % = 55, + 5 (rounding each component would give 28 + 28 + 5 = 61)
      expect(quotePremium([item('rune'), item('moonstone')], newCustomer)).toBe(60);
    });

    it('adds the processing fee after all surcharges and discounts', () => {
      // 40 - 20 % = 32, - 15 % = 27.2, rounded up to 28, + 5
      expect(quotePremium([item('potion')], { yearsWithMHPCO: 2, previousContracts: 1 })).toBe(33);
    });
  });
});
