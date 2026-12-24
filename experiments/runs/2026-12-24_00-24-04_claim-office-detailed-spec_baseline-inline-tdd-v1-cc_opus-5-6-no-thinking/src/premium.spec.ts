import { describe, expect, it } from 'vitest';
import { quotePremium } from './premium';

const newCustomer = { yearsWithMHPCO: 0, isFollowUp: false };

describe('quotePremium', () => {
  it('charges only the processing fee for an empty quote', () => {
    expect(quotePremium([], newCustomer)).toBe(5);
  });

  // base + 10 % initial assessment + 5 G fee
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 32.5 rounded up
    ['moonstone', 33],
  ])('charges base premium, initial assessment and fee for a %s', (type, premium) => {
    expect(quotePremium([{ type }], newCustomer)).toBe(premium);
  });

  const many = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

  describe('building blocks', () => {
    it.each([
      ['two runes', many('rune', 2), 60],
      ['exactly three runes', many('rune', 3), 71],
      ['four runes', many('rune', 4), 115],
      ['six runes', many('rune', 6), 170],
      ['mixed components', [...many('rune', 2), ...many('moonstone', 1)], 88],
      ['a block of each type', [...many('rune', 3), ...many('moonstone', 3)], 137],
      ['a block next to four of another type', [...many('rune', 3), ...many('moonstone', 4)], 181],
      ['three swords', many('sword', 3), 335],
    ])('prices %s', (_name, items, premium) => {
      expect(quotePremium(items, newCustomer)).toBe(premium);
    });
  });

  describe('item-specific surcharges', () => {
    it.each([
      ['a cursed sword', [{ type: 'sword', cursed: true }], 165],
      ['an explicitly uncursed sword', [{ type: 'sword', cursed: false }], 115],
      ['enchantment 4', [{ type: 'sword', enchantment: 4 }], 115],
      ['enchantment 5', [{ type: 'sword', enchantment: 5 }], 145],
      ['cursed and enchanted', [{ type: 'sword', cursed: true, enchantment: 5 }], 195],
      ['only the affected item', [{ type: 'sword' }, { type: 'potion', cursed: true }], 179],
      // 60 block + 12.5 (50 % of the 25 G individual base premium) + 6 + 5
      ['a cursed rune within a block', [{ type: 'rune', cursed: true }, ...many('rune', 2)], 84],
    ])('charges %s', (_name, items, premium) => {
      expect(quotePremium(items, newCustomer)).toBe(premium);
    });
  });

  describe('policy-wide modifiers', () => {
    const sword = [{ type: 'sword' }];

    it.each([
      ['no loyalty discount after 1 year', 1, false, 115],
      ['loyalty discount from 2 years', 2, false, 95],
      ['follow-up discount', 0, true, 100],
      ['both discounts', 2, true, 80],
    ])('applies %s', (_name, yearsWithMHPCO, isFollowUp, premium) => {
      expect(quotePremium(sword, { yearsWithMHPCO, isFollowUp })).toBe(premium);
    });

    it('never compounds modifiers with item surcharges', () => {
      const items = [{ type: 'sword', cursed: true, enchantment: 7 }];
      expect(quotePremium(items, { yearsWithMHPCO: 3, isFollowUp: true })).toBe(160);
    });

    it('charges only the fee for an empty quote despite discounts', () => {
      expect(quotePremium([], { yearsWithMHPCO: 3, isFollowUp: true })).toBe(5);
    });
  });

  it('rejects an unknown item type', () => {
    expect(() => quotePremium([{ type: 'broom' }], newCustomer)).toThrow('unknown item type: broom');
  });
});
