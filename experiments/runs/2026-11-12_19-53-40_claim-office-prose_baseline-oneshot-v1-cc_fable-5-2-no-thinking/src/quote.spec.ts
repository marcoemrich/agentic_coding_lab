import { describe, expect, it } from 'vitest';
import type { ItemType } from './price-list';
import { quotePremium, type QuoteTerms } from './quote';
import type { Item } from './scenario';

const item = (type: ItemType, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const items = (count: number, type: ItemType, overrides: Partial<Item> = {}): Item[] =>
  Array.from({ length: count }, () => item(type, overrides));

const FIRST: QuoteTerms = { yearsWithMHPCO: 0, firstInsurance: true };
const FOLLOW_UP: QuoteTerms = { yearsWithMHPCO: 0, firstInsurance: false };

describe('quotePremium', () => {
  describe('price list (first insurance: +10 %, processing fee: +5 G)', () => {
    it.each<[ItemType, number]>([
      ['sword', 115], // 100 * 1.1 + 5
      ['amulet', 71], // 60 * 1.1 + 5
      ['staff', 93], // 80 * 1.1 + 5
      ['potion', 49], // 40 * 1.1 + 5
      ['rune', 33], // 25 * 1.1 + 5 = 32.5
      ['moonstone', 33],
    ])('quotes a single %s at %i G', (type, premium) => {
      expect(quotePremium([item(type)], FIRST)).toBe(premium);
    });

    it('sums the premiums of all items', () => {
      // (100 + 60 + 40) * 1.1 + 5
      expect(quotePremium([item('sword'), item('amulet'), item('potion')], FIRST)).toBe(225);
    });

    it('charges only the processing fee for an empty list', () => {
      expect(quotePremium([], FIRST)).toBe(5);
    });
  });

  describe('component building blocks', () => {
    it('offers 3 alike components at a base premium of 60 G', () => {
      // 60 * 1.1 + 5
      expect(quotePremium(items(3, 'rune'), FIRST)).toBe(71);
    });

    it('charges components beyond a block individually', () => {
      // (60 + 25) * 1.1 + 5 = 98.5
      expect(quotePremium(items(4, 'rune'), FIRST)).toBe(99);
    });

    it('forms as many blocks as possible', () => {
      // (60 + 60) * 1.1 + 5
      expect(quotePremium(items(6, 'moonstone'), FIRST)).toBe(137);
    });

    it('does not combine different component types into a block', () => {
      // 3 * 25 * 1.1 + 5 = 87.5
      expect(quotePremium([...items(2, 'rune'), item('moonstone')], FIRST)).toBe(88);
    });

    it('forms blocks per component type', () => {
      // (60 + 60 + 25) * 1.1 + 5 = 164.5
      expect(quotePremium([...items(3, 'rune'), ...items(4, 'moonstone')], FIRST)).toBe(165);
    });

    it('finds alike components anywhere in the list', () => {
      const list = [item('rune'), item('sword'), item('rune'), item('moonstone'), item('rune')];
      // (100 + 60 + 25) * 1.1 + 5 = 208.5
      expect(quotePremium(list, FIRST)).toBe(209);
    });

    it('applies risk surcharges to the block premium', () => {
      // 60 * 1.5 * 1.1 + 5
      expect(quotePremium(items(3, 'rune', { cursed: true }), FIRST)).toBe(104);
    });

    it('surcharges only the share of the risky component in a block', () => {
      // (20 + 20 + 20 * 1.5) * 1.1 + 5
      expect(quotePremium([...items(2, 'rune'), item('rune', { cursed: true })], FIRST)).toBe(82);
    });

    it('keeps the riskiest components outside the block, whatever the order', () => {
      const cursed = item('rune', { cursed: true });
      // (60 + 25 * 1.5) * 1.1 + 5 = 112.25
      expect(quotePremium([cursed, ...items(3, 'rune')], FIRST)).toBe(113);
      expect(quotePremium([...items(3, 'rune'), cursed], FIRST)).toBe(113);
    });
  });

  describe('risk surcharges', () => {
    it('adds 50 % for a cursed item', () => {
      // 100 * 1.5 * 1.1 + 5
      expect(quotePremium([item('sword', { cursed: true })], FIRST)).toBe(170);
    });

    it('adds 30 % for an enchantment level of 5 or more', () => {
      // 100 * 1.3 * 1.1 + 5
      expect(quotePremium([item('sword', { enchantment: 5 })], FIRST)).toBe(148);
      expect(quotePremium([item('sword', { enchantment: 9 })], FIRST)).toBe(148);
    });

    it('adds no enchantment surcharge below level 5', () => {
      expect(quotePremium([item('sword', { enchantment: 4 })], FIRST)).toBe(115);
    });

    it('adds both surcharges for a cursed, highly enchanted item', () => {
      // 100 * (1 + 0.5 + 0.3) * 1.1 + 5
      expect(quotePremium([item('sword', { cursed: true, enchantment: 5 })], FIRST)).toBe(203);
    });

    it('surcharges only the risky items', () => {
      // (100 + 60 * 1.5) * 1.1 + 5
      expect(quotePremium([item('sword'), item('amulet', { cursed: true })], FIRST)).toBe(214);
    });
  });

  describe('customer modifiers', () => {
    it('grants a 20 % loyalty discount from 2 years with the MHPCO', () => {
      // 100 * 0.8 * 1.1 + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, firstInsurance: true })).toBe(93);
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 30, firstInsurance: true })).toBe(93);
    });

    it('grants no loyalty discount below 2 years', () => {
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 1, firstInsurance: true })).toBe(115);
    });

    it('grants 15 % discount instead of the initial surcharge on follow-up contracts', () => {
      // 100 * 0.85 + 5
      expect(quotePremium([item('sword')], FOLLOW_UP)).toBe(90);
    });

    it('combines loyalty and follow-up discount', () => {
      // 100 * 0.8 * 0.85 + 5
      expect(quotePremium([item('sword')], { yearsWithMHPCO: 2, firstInsurance: false })).toBe(73);
    });

    it('adds the processing fee after all discounts', () => {
      expect(quotePremium([], { yearsWithMHPCO: 2, firstInsurance: false })).toBe(5);
    });
  });

  describe('rounding', () => {
    it('rounds the premium up to whole G', () => {
      // 40 * 1.3 * 0.8 * 1.1 + 5 = 50.76
      const potion = item('potion', { enchantment: 5 });
      expect(quotePremium([potion], { yearsWithMHPCO: 2, firstInsurance: true })).toBe(51);
    });

    it('rounds once, at the end', () => {
      // 60 * 1.3 * 0.8 * 1.1 + 5 = 73.64; rounding every intermediate amount would give 75
      const amulet = item('amulet', { enchantment: 5 });
      expect(quotePremium([amulet], { yearsWithMHPCO: 2, firstInsurance: true })).toBe(74);
    });
  });
});
