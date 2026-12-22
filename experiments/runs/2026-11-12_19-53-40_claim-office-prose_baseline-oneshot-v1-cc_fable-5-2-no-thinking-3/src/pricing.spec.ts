import { describe, expect, it } from 'vitest';
import { insuranceSum, quotePremium } from './pricing';
import type { Item } from './types';

const newCustomer = { yearsWithMHPCO: 0, previousContracts: 0 };
const followUp = { yearsWithMHPCO: 0, previousContracts: 1 };

const runes = (count: number, extra: Partial<Item> = {}): Item[] =>
  Array.from({ length: count }, () => ({ type: 'rune', ...extra }));

describe('quotePremium', () => {
  describe('price list', () => {
    it.each([
      ['sword', 115],
      ['amulet', 71],
      ['staff', 93],
      ['potion', 49],
    ])('charges a first %s at base premium plus assessment surcharge and fee', (type, premium) => {
      expect(quotePremium([{ type }], newCustomer)).toBe(premium);
    });

    it('charges a single component 25 G base premium', () => {
      // 25 * 1.1 = 27.5, + 5 = 32.5, rounded up
      expect(quotePremium([{ type: 'rune' }], newCustomer)).toBe(33);
      expect(quotePremium([{ type: 'moonstone' }], newCustomer)).toBe(33);
    });

    it('tariffs types outside the main items as components', () => {
      expect(quotePremium([{ type: 'phoenix feather' }], newCustomer)).toBe(33);
    });

    it('sums the base premiums of several items', () => {
      // (100 + 60) * 1.1 + 5
      expect(quotePremium([{ type: 'sword' }, { type: 'amulet' }], newCustomer)).toBe(181);
    });

    it('charges only the processing fee for an empty item list', () => {
      expect(quotePremium([], newCustomer)).toBe(5);
    });
  });

  describe('building blocks', () => {
    it('charges two alike components individually', () => {
      // 50 * 1.1 + 5
      expect(quotePremium(runes(2), newCustomer)).toBe(60);
    });

    it('offers three alike components at 60 G base premium', () => {
      // 60 * 1.1 + 5
      expect(quotePremium(runes(3), newCustomer)).toBe(71);
    });

    it('charges components beyond a block individually', () => {
      // (60 + 25) * 1.1 = 93.5, + 5 = 98.5
      expect(quotePremium(runes(4), newCustomer)).toBe(99);
    });

    it('forms several blocks', () => {
      // 120 * 1.1 + 5
      expect(quotePremium(runes(6), newCustomer)).toBe(137);
    });

    it('does not form a block from components of different types', () => {
      // 75 * 1.1 = 82.5, + 5 = 87.5
      const items = [...runes(2), { type: 'moonstone' }];
      expect(quotePremium(items, newCustomer)).toBe(88);
    });

    it('forms blocks per type regardless of the order of the items', () => {
      const items = [
        { type: 'rune' },
        { type: 'moonstone' },
        { type: 'rune' },
        { type: 'sword' },
        { type: 'rune' },
      ];
      // (60 + 25 + 100) * 1.1 = 203.5, + 5 = 208.5
      expect(quotePremium(items, newCustomer)).toBe(209);
    });

    it('applies risk surcharges to a block of cursed components', () => {
      // 60 * 1.5 * 1.1 + 5
      expect(quotePremium(runes(3, { cursed: true }), newCustomer)).toBe(104);
    });

    it('applies risk surcharges per component within a block', () => {
      const items = [
        { type: 'rune', cursed: true },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune', cursed: true },
      ];
      // (20 * 1.5 + 20 + 20 + 25 * 1.5) * 1.1 = 118.25, + 5 = 123.25
      expect(quotePremium(items, newCustomer)).toBe(124);
    });
  });

  describe('risk surcharges', () => {
    it('adds 50 % for a cursed item', () => {
      // 100 * 1.5 * 1.1 + 5
      expect(quotePremium([{ type: 'sword', cursed: true }], newCustomer)).toBe(170);
    });

    it('adds 30 % from enchantment level 5', () => {
      // 100 * 1.3 * 1.1 + 5
      expect(quotePremium([{ type: 'sword', enchantment: 5 }], newCustomer)).toBe(148);
    });

    it('adds no surcharge below enchantment level 5', () => {
      expect(quotePremium([{ type: 'sword', enchantment: 4 }], newCustomer)).toBe(115);
    });

    it('applies both surcharges to a cursed, highly enchanted item', () => {
      // 100 * 1.5 * 1.3 * 1.1 = 214.5, + 5 = 219.5
      const items = [{ type: 'sword', cursed: true, enchantment: 7 }];
      expect(quotePremium(items, newCustomer)).toBe(220);
    });

    it('surcharges only the item concerned', () => {
      // (100 * 1.5 + 60) * 1.1 + 5
      const items = [{ type: 'sword', cursed: true }, { type: 'amulet' }];
      expect(quotePremium(items, newCustomer)).toBe(236);
    });
  });

  describe('customer modifiers', () => {
    it('grants no loyalty discount below two years', () => {
      expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 1, previousContracts: 0 })).toBe(
        115,
      );
    });

    it('grants 20 % loyalty discount from two years', () => {
      // 100 * 0.8 * 1.1 + 5
      expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(
        93,
      );
    });

    it('grants 15 % on a contract after the first instead of the assessment surcharge', () => {
      // 100 * 0.85 + 5
      expect(quotePremium([{ type: 'sword' }], followUp)).toBe(90);
    });

    it('combines loyalty and follow-up discount', () => {
      // 100 * 0.8 * 0.85 + 5
      expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 5, previousContracts: 3 })).toBe(
        73,
      );
    });

    it('does not discount the processing fee', () => {
      expect(quotePremium([], { yearsWithMHPCO: 5, previousContracts: 3 })).toBe(5);
    });
  });

  describe('rounding', () => {
    it('rounds up in favor of the MHPCO', () => {
      // 60 * 0.8 * 1.1 = 52.8, + 5 = 57.8
      expect(quotePremium([{ type: 'amulet' }], { yearsWithMHPCO: 5, previousContracts: 0 })).toBe(
        58,
      );
    });

    it('rounds only the final amount', () => {
      // 2 * 25 * 1.5 * 1.1 = 82.5, + 5 = 87.5 (rounding per item would give 89)
      expect(quotePremium(runes(2, { cursed: true }), newCustomer)).toBe(88);
    });

    it('does not round up amounts that are whole', () => {
      // 100 * 1.1 is 110.00000000000001 in floating point
      expect(quotePremium([{ type: 'sword' }], newCustomer)).toBe(115);
    });
  });
});

describe('insuranceSum', () => {
  it.each([
    ['sword', 1000],
    ['amulet', 600],
    ['staff', 800],
    ['potion', 400],
    ['rune', 250],
    ['moonstone', 250],
  ])('insures a %s at its listed value', (type, value) => {
    expect(insuranceSum([{ type }])).toBe(value);
  });

  it('insures every component of a building block at full value', () => {
    expect(insuranceSum([...runes(3), { type: 'sword' }])).toBe(1750);
  });

  it('is zero without items', () => {
    expect(insuranceSum([])).toBe(0);
  });
});
