import { describe, expect, it } from 'vitest';
import type { Item } from './model';
import { quotePremium } from './quote';

const newCustomer = { yearsWithMHPCO: 0, earlierContracts: 0 };
const firstQuote = (items: Item[]) => quotePremium(items, newCustomer);
const many = (count: number, item: Item): Item[] => Array.from({ length: count }, () => ({ ...item }));

describe('quotePremium', () => {
  describe('price list (first insurance: +10 %, plus 5 G fee)', () => {
    it.each([
      ['sword', 115],
      ['amulet', 71],
      ['staff', 93],
      ['potion', 49],
    ])('quotes a %s', (type, premium) => {
      expect(firstQuote([{ type }])).toBe(premium);
    });

    it.each(['rune', 'moonstone', 'crystal'])('quotes a single %s as a component, rounded up', (type) => {
      // 25 * 1.1 = 27.5 -> 28, + 5
      expect(firstQuote([{ type }])).toBe(33);
    });

    it('sums the premiums of several items before rounding', () => {
      // (100 + 60 + 25) * 1.1 = 203.5 -> 204, + 5
      expect(firstQuote([{ type: 'sword' }, { type: 'amulet' }, { type: 'rune' }])).toBe(209);
    });

    it('charges only the processing fee for an empty list', () => {
      expect(firstQuote([])).toBe(5);
    });
  });

  describe('building blocks of components', () => {
    it('offers 3 alike components at 60 G', () => {
      expect(firstQuote(many(3, { type: 'rune' }))).toBe(71);
    });

    it('does not form a block from components of different types', () => {
      // 75 * 1.1 = 82.5 -> 83, + 5
      expect(firstQuote([...many(2, { type: 'rune' }), { type: 'moonstone' }])).toBe(88);
    });

    it('charges leftovers beyond a block at the regular premium', () => {
      // (60 + 25) * 1.1 = 93.5 -> 94, + 5
      expect(firstQuote(many(4, { type: 'rune' }))).toBe(99);
      // (60 + 50) * 1.1 = 121, + 5
      expect(firstQuote(many(5, { type: 'rune' }))).toBe(126);
    });

    it('forms several blocks', () => {
      expect(firstQuote(many(6, { type: 'rune' }))).toBe(137);
      expect(firstQuote([...many(3, { type: 'rune' }), ...many(3, { type: 'moonstone' })])).toBe(137);
    });

    it('forms blocks regardless of the order of the items', () => {
      const rune = { type: 'rune' };
      const moonstone = { type: 'moonstone' };
      expect(firstQuote([rune, moonstone, rune, { type: 'sword' }, moonstone, rune])).toBe(
        firstQuote([{ type: 'sword' }, rune, rune, rune, moonstone, moonstone]),
      );
    });

    it('applies a risk surcharge to the block share of the affected component', () => {
      // (20 * 1.5 + 40) * 1.1 = 77, + 5
      expect(firstQuote([{ type: 'rune', cursed: true }, ...many(2, { type: 'rune' })])).toBe(82);
    });

    it('keeps the riskiest component out of the block, in the MHPCO\'s favor', () => {
      // (25 * 1.5 + 60) * 1.1 = 107.25 -> 108, + 5
      const expected = 113;
      expect(firstQuote([{ type: 'rune', cursed: true }, ...many(3, { type: 'rune' })])).toBe(expected);
      expect(firstQuote([...many(3, { type: 'rune' }), { type: 'rune', cursed: true }])).toBe(expected);
    });
  });

  describe('risk surcharges', () => {
    it('adds 50 % for a cursed item', () => {
      expect(firstQuote([{ type: 'sword', cursed: true }])).toBe(170);
    });

    it('adds 30 % from enchantment level 5', () => {
      expect(firstQuote([{ type: 'sword', enchantment: 4 }])).toBe(115);
      expect(firstQuote([{ type: 'sword', enchantment: 5 }])).toBe(148);
      expect(firstQuote([{ type: 'sword', enchantment: 9 }])).toBe(148);
    });

    it('compounds both surcharges on a cursed, highly enchanted item', () => {
      // 100 * 1.5 * 1.3 * 1.1 = 214.5 -> 215, + 5
      expect(firstQuote([{ type: 'sword', cursed: true, enchantment: 5 }])).toBe(220);
    });

    it('surcharges only the affected item', () => {
      // (100 * 1.5 + 60) * 1.1 = 231, + 5
      expect(firstQuote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(236);
    });
  });

  describe('customer modifiers', () => {
    const sword = [{ type: 'sword' }];

    it('grants the loyalty discount from 2 years with the MHPCO', () => {
      expect(quotePremium(sword, { yearsWithMHPCO: 1, earlierContracts: 0 })).toBe(115);
      // 100 * 0.8 * 1.1 = 88, + 5
      expect(quotePremium(sword, { yearsWithMHPCO: 2, earlierContracts: 0 })).toBe(93);
      expect(quotePremium(sword, { yearsWithMHPCO: 30, earlierContracts: 0 })).toBe(93);
    });

    it('grants 15 % on every contract after the first instead of the initial surcharge', () => {
      expect(quotePremium(sword, { yearsWithMHPCO: 0, earlierContracts: 1 })).toBe(90);
      expect(quotePremium(sword, { yearsWithMHPCO: 0, earlierContracts: 7 })).toBe(90);
    });

    it('combines the loyalty and follow-up discounts', () => {
      // 100 * 0.8 * 0.85 = 68, + 5
      expect(quotePremium(sword, { yearsWithMHPCO: 2, earlierContracts: 1 })).toBe(73);
    });

    it('never discounts the processing fee', () => {
      expect(quotePremium([], { yearsWithMHPCO: 10, earlierContracts: 3 })).toBe(5);
    });
  });

  describe('rounding', () => {
    it('rounds up in the MHPCO\'s favor', () => {
      // 60 * 0.8 * 1.1 = 52.8 -> 53, + 5
      expect(quotePremium([{ type: 'amulet' }], { yearsWithMHPCO: 5, earlierContracts: 0 })).toBe(58);
      // 25 * 0.85 = 21.25 -> 22, + 5
      expect(quotePremium([{ type: 'rune' }], { yearsWithMHPCO: 0, earlierContracts: 1 })).toBe(27);
    });

    it('does not round up amounts that are already whole', () => {
      // 100 * 1.3 * 1.1 = 143 exactly, although 1.3 * 1.1 is not exact in floating point
      expect(firstQuote([{ type: 'sword', enchantment: 5 }])).toBe(148);
      // 40 * 1.5 * 1.3 * 0.8 * 0.85 = 53.04 -> 54, + 5
      expect(
        quotePremium([{ type: 'potion', cursed: true, enchantment: 6 }], { yearsWithMHPCO: 3, earlierContracts: 2 }),
      ).toBe(59);
    });
  });
});
