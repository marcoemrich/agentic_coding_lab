import { describe, expect, it } from 'vitest';
import { Policy } from './policy';

const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe('Policy', () => {
  describe('single damage', () => {
    it.each([
      ['a plain item in full', { type: 'sword' }, 500, 400],
      ['a component in full', { type: 'rune' }, 200, 100],
      ['enchantment 7 in full', { type: 'sword', enchantment: 7 }, 500, 400],
      ['enchantment 8 at 50 %', { type: 'sword', enchantment: 8 }, 500, 150],
      ['dragon material in full', { type: 'sword', material: 'dragon' }, 500, 400],
      ['dragon with enchantment 8 at 50 %', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
      ['a fraction rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
      ['nothing below the deductible', { type: 'sword' }, 60, 0],
    ])('reimburses %s', (_name, item, amount, payout) => {
      expect(new Policy([item]).claim([damage(item.type, amount)]).payout).toBe(payout);
    });
  });

  describe('several damages', () => {
    it('applies the deductible to every damage', () => {
      const policy = new Policy([{ type: 'sword' }, { type: 'sword' }]);
      expect(policy.claim([damage('sword', 300), damage('sword', 400)]).payout).toBe(500);
    });

    it('rounds only the final payout', () => {
      const policy = new Policy([
        { type: 'sword', enchantment: 8 },
        { type: 'staff', enchantment: 9 },
      ]);
      expect(policy.claim([damage('sword', 301), damage('staff', 301)]).payout).toBe(101);
    });

    it('does not offset a damage below the deductible against another', () => {
      const policy = new Policy([{ type: 'sword' }, { type: 'staff' }]);
      expect(policy.claim([damage('sword', 10), damage('staff', 300)]).payout).toBe(200);
    });

    it('assigns damages of one type to the covered items in quote order', () => {
      const policy = new Policy([{ type: 'sword', enchantment: 8 }, { type: 'sword' }]);
      expect(policy.claim([damage('sword', 400), damage('sword', 1000)]).payout).toBe(1000);
    });
  });

  describe('cap', () => {
    it('is twice the insurance sum of all items, ignoring block prices', () => {
      const runes = Array.from({ length: 3 }, () => ({ type: 'rune' }));
      const policy = new Policy([{ type: 'sword' }, { type: 'sword', cursed: true }, ...runes]);
      expect(policy.claim([])).toEqual({ payout: 0, remainingCap: 5500 });
    });

    it('is used up over several claims', () => {
      const policy = new Policy([{ type: 'potion' }]);
      expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 500, remainingCap: 300 });
      expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 300, remainingCap: 0 });
      expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 0, remainingCap: 0 });
    });
  });

  describe('invalid claims', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'rune' }]);

    it.each([
      ['an unknown type', [damage('broom', 200)], 'not covered'],
      ['a type that is not covered', [damage('amulet', 200)], 'not covered'],
      ['more damages than covered items', [damage('sword', 200), damage('sword', 200)], 'more damages'],
      ['a negative amount', [damage('sword', -1)], 'negative'],
    ])('rejects %s', (_name, damages, message) => {
      expect(() => policy.claim(damages)).toThrow(message);
    });
  });
});
