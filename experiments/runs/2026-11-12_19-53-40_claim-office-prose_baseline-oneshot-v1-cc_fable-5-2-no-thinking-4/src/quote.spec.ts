import { describe, expect, it } from 'vitest';
import { quotePremium, type QuoteContext } from './quote';
import type { Item } from './types';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const times = (count: number, type: string, overrides: Partial<Item> = {}): Item[] =>
  Array.from({ length: count }, () => item(type, overrides));

// A follow-up contract of a customer without loyalty discount carries a plain
// 15 % discount, which keeps the item-level expectations easy to read.
const firstContract: QuoteContext = { yearsWithMHPCO: 0, previousContracts: 0 };
const followUpContract: QuoteContext = { yearsWithMHPCO: 0, previousContracts: 1 };

describe('quotePremium', () => {
  describe('price list', () => {
    it.each([
      ['sword', 115], // 100 * 1.1 + 5
      ['amulet', 71], // 60 * 1.1 + 5
      ['staff', 93], // 80 * 1.1 + 5
      ['potion', 49], // 40 * 1.1 + 5
      ['rune', 33], // 25 * 1.1 + 5 = 32.5
      ['moonstone', 33],
    ])('quotes a first insurance of a single %s at %i G', (type, premium) => {
      expect(quotePremium([item(type)], firstContract)).toBe(premium);
    });

    it('sums the premiums of all items', () => {
      // (100 + 60 + 80 + 40) * 1.1 + 5
      const items = [item('sword'), item('amulet'), item('staff'), item('potion')];
      expect(quotePremium(items, firstContract)).toBe(313);
    });

    it('prices unknown item types as components', () => {
      expect(quotePremium([item('crystal')], firstContract)).toBe(33);
    });

    it('charges only the processing fee for an empty list', () => {
      expect(quotePremium([], firstContract)).toBe(5);
    });
  });

  describe('component building blocks', () => {
    it('offers 3 alike components at the special block premium', () => {
      expect(quotePremium(times(3, 'rune'), firstContract)).toBe(71); // 60 * 1.1 + 5
    });

    it('does not apply the block premium to 2 alike components', () => {
      expect(quotePremium(times(2, 'rune'), firstContract)).toBe(60); // 50 * 1.1 + 5
    });

    it('prices components beyond a full block individually', () => {
      expect(quotePremium(times(4, 'rune'), firstContract)).toBe(99); // 85 * 1.1 + 5 = 98.5
      expect(quotePremium(times(5, 'rune'), firstContract)).toBe(126); // 110 * 1.1 + 5
    });

    it('forms several blocks', () => {
      expect(quotePremium(times(6, 'rune'), firstContract)).toBe(137); // 120 * 1.1 + 5
    });

    it('does not mix different component types into one block', () => {
      const items = [...times(2, 'rune'), item('moonstone')];
      expect(quotePremium(items, firstContract)).toBe(88); // 75 * 1.1 + 5 = 87.5
    });

    it('forms blocks per component type', () => {
      const items = [...times(3, 'rune'), ...times(3, 'moonstone')];
      expect(quotePremium(items, firstContract)).toBe(137);
    });

    it('recognizes a block regardless of the order of the items', () => {
      const items = [item('rune'), item('moonstone'), item('rune'), item('sword'), item('rune')];
      expect(quotePremium(items, firstContract)).toBe(209); // (60 + 25 + 100) * 1.1 + 5 = 208.5
    });

    it('does not offer main items in blocks', () => {
      expect(quotePremium(times(3, 'potion'), firstContract)).toBe(137); // 120 * 1.1 + 5
    });

    it('applies risk surcharges to the share of a block member', () => {
      const items = [...times(2, 'rune'), item('rune', { cursed: true })];
      expect(quotePremium(items, followUpContract)).toBe(65); // (20 + 20 + 30) * 0.85 + 5 = 64.5
    });

    it('keeps the riskiest components out of the block', () => {
      const items = [item('rune', { cursed: true }), ...times(3, 'rune')];
      // (60 + 25 * 1.5) * 0.85 + 5 = 87.875
      expect(quotePremium(items, followUpContract)).toBe(88);
    });
  });

  describe('risk surcharges', () => {
    it('adds 50 % for a cursed item', () => {
      expect(quotePremium([item('sword', { cursed: true })], firstContract)).toBe(170); // 150 * 1.1 + 5
    });

    it('adds 30 % for a highly enchanted item', () => {
      expect(quotePremium([item('sword', { enchantment: 5 })], firstContract)).toBe(148); // 130 * 1.1 + 5
      expect(quotePremium([item('sword', { enchantment: 9 })], firstContract)).toBe(148);
    });

    it('adds no enchantment surcharge below level 5', () => {
      expect(quotePremium([item('sword', { enchantment: 4 })], firstContract)).toBe(115);
    });

    it('compounds both surcharges for a cursed, highly enchanted item', () => {
      const items = [item('sword', { cursed: true, enchantment: 5 })];
      expect(quotePremium(items, firstContract)).toBe(220); // 100 * 1.5 * 1.3 * 1.1 + 5 = 219.5
    });

    it('surcharges only the affected item', () => {
      const items = [item('sword', { cursed: true }), item('amulet')];
      expect(quotePremium(items, firstContract)).toBe(236); // (150 + 60) * 1.1 + 5
    });
  });

  describe('customer modifiers', () => {
    it('adds the 10 % initial assessment surcharge to a first insurance', () => {
      expect(quotePremium([item('sword')], firstContract)).toBe(115);
    });

    it('grants 15 % discount on each contract after the first', () => {
      expect(quotePremium([item('sword')], followUpContract)).toBe(90); // 100 * 0.85 + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 0, previousContracts: 7 })).toBe(90);
    });

    it('grants 20 % loyalty discount from 2 years with the MHPCO', () => {
      // 100 * 0.8 * 1.1 + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(93);
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 30, previousContracts: 0 })).toBe(93);
    });

    it('grants no loyalty discount below 2 years', () => {
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 1, previousContracts: 0 })).toBe(115);
    });

    it('combines loyalty and follow-up discount', () => {
      // 100 * 0.8 * 0.85 + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, previousContracts: 1 })).toBe(73);
    });

    it('does not discount the processing fee', () => {
      // 40 * 0.8 * 0.85 + 5 = 32.2
      expect(quotePremium([item('potion')], { yearsWithMHPCO: 5, previousContracts: 3 })).toBe(33);
    });
  });

  describe('rounding', () => {
    it('rounds the premium up to whole G', () => {
      // 60 * 0.8 * 1.1 + 5 = 57.8
      expect(quotePremium([item('amulet')], { yearsWithMHPCO: 5, previousContracts: 0 })).toBe(58);
    });

    it('rounds only once, at the end', () => {
      // 2 * 37.5 * 0.8 * 1.1 + 5 = 71 exactly; rounding each rune first would give 72
      const items = times(2, 'rune', { cursed: true });
      expect(quotePremium(items, { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(71);
    });

    it('keeps exact whole premiums free of floating point drift', () => {
      // naive float math: 100 * 1.1 = 110.00000000000001, rounded up to 111
      expect(quotePremium([item('sword')], firstContract)).toBe(115);
    });
  });
});
