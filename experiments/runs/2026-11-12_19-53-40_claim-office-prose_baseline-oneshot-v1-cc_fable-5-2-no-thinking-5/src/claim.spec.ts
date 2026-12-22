import { describe, expect, it } from 'vitest';
import { issuePolicy, settleClaim } from './claim';
import type { Item } from './items';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

describe('issuePolicy', () => {
  it('caps the total payout at twice the insurance sum', () => {
    expect(issuePolicy([item('sword')]).remainingCap).toBe(2000);
    expect(issuePolicy([item('amulet'), item('rune'), item('rune')]).remainingCap).toBe(2200);
  });

  it('insures components in a building block at their full insurance value', () => {
    expect(issuePolicy([item('rune'), item('rune'), item('rune')]).remainingCap).toBe(1500);
  });
});

describe('settleClaim', () => {
  describe('deductible', () => {
    it('deducts 100 G from the damage', () => {
      const policy = issuePolicy([item('amulet')]);
      expect(settleClaim(policy, [{ itemType: 'amulet', amount: 200 }])).toEqual({ payout: 100, remainingCap: 1100 });
    });

    it('pays nothing for damage up to the deductible', () => {
      const policy = issuePolicy([item('amulet')]);
      expect(settleClaim(policy, [{ itemType: 'amulet', amount: 100 }])).toEqual({ payout: 0, remainingCap: 1200 });
      expect(settleClaim(policy, [{ itemType: 'amulet', amount: 40 }])).toEqual({ payout: 0, remainingCap: 1200 });
    });

    it('pays nothing for an event without damages', () => {
      const policy = issuePolicy([item('amulet')]);
      expect(settleClaim(policy, [])).toEqual({ payout: 0, remainingCap: 1200 });
    });

    it('applies the deductible once per damage event, not per damaged item', () => {
      const policy = issuePolicy([item('amulet'), item('sword')]);
      const damages = [
        { itemType: 'amulet', amount: 200 },
        { itemType: 'sword', amount: 300 },
      ];
      expect(settleClaim(policy, damages)).toEqual({ payout: 400, remainingCap: 2800 });
    });
  });

  describe('reimbursement', () => {
    it('reimburses half of the damage to an item of enchantment level 8', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 })]);
      // 500 / 2 - 100
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(150);
    });

    it('reimburses half of the damage to an item above enchantment level 8', () => {
      const policy = issuePolicy([item('sword', { enchantment: 12 })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(150);
    });

    it('reimburses the full damage to an item of enchantment level 7', () => {
      const policy = issuePolicy([item('sword', { enchantment: 7 })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(400);
    });

    it('reimburses the full damage to an item made of dragon material', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon' })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(400);
    });

    it('reimburses the full damage to a dragon item even when highly enchanted', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon', enchantment: 9 })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(400);
    });

    it.each(['Dragon', 'dragonscale', 'dragon bone'])('recognises %s as dragon material', (material) => {
      const policy = issuePolicy([item('sword', { material, enchantment: 9 })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(400);
    });

    it('halves only the damage to the highly enchanted item', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 }), item('amulet')]);
      const damages = [
        { itemType: 'sword', amount: 500 },
        { itemType: 'amulet', amount: 300 },
      ];
      // 250 + 300 - 100
      expect(settleClaim(policy, damages).payout).toBe(450);
    });

    it('does not reimburse damage to an item type the policy does not insure', () => {
      const policy = issuePolicy([item('amulet')]);
      const damages = [
        { itemType: 'amulet', amount: 300 },
        { itemType: 'sword', amount: 900 },
      ];
      expect(settleClaim(policy, damages)).toEqual({ payout: 200, remainingCap: 1000 });
    });

    it('applies the lowest rate when insured items of the damaged type differ', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon' }), item('sword', { enchantment: 8 })]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 500 }]).payout).toBe(150);
    });

    it('matches the damaged item type regardless of case', () => {
      const policy = issuePolicy([item('Amulet')]);
      expect(settleClaim(policy, [{ itemType: 'amulet', amount: 300 }]).payout).toBe(200);
    });
  });

  describe('rounding', () => {
    it('rounds the payout down in the favor of the MHPCO', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 })]);
      // 301 / 2 - 100 = 50.5
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 301 }]).payout).toBe(50);
    });

    it('rounds the payout once rather than every damage', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 })]);
      const damages = [
        { itemType: 'sword', amount: 301 },
        { itemType: 'sword', amount: 301 },
      ];
      // 150.5 + 150.5 - 100
      expect(settleClaim(policy, damages).payout).toBe(201);
    });
  });

  describe('cap', () => {
    it('reduces the remaining cap by the payout', () => {
      const policy = issuePolicy([item('sword')]);
      expect(settleClaim(policy, [{ itemType: 'sword', amount: 700 }])).toEqual({ payout: 600, remainingCap: 1400 });
    });

    it('limits the payout to the remaining cap', () => {
      const policy = issuePolicy([item('potion')]);
      expect(settleClaim(policy, [{ itemType: 'potion', amount: 5000 }])).toEqual({ payout: 800, remainingCap: 0 });
    });

    it('pays out exactly the remaining cap when the claim matches it', () => {
      const policy = issuePolicy([item('potion')]);
      expect(settleClaim(policy, [{ itemType: 'potion', amount: 900 }])).toEqual({ payout: 800, remainingCap: 0 });
    });

    it('pays nothing once the cap is exhausted', () => {
      const exhausted = { ...issuePolicy([item('potion')]), remainingCap: 0 };
      expect(settleClaim(exhausted, [{ itemType: 'potion', amount: 500 }])).toEqual({ payout: 0, remainingCap: 0 });
    });

    it('does not change the policy it settles against', () => {
      const policy = issuePolicy([item('sword')]);
      settleClaim(policy, [{ itemType: 'sword', amount: 700 }]);
      expect(policy.remainingCap).toBe(2000);
    });
  });
});
