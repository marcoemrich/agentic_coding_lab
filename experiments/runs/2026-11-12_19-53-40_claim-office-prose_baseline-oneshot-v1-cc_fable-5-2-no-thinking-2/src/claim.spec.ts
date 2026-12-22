import { describe, expect, it } from 'vitest';
import { issuePolicy, settleClaim } from './claim';
import type { Damage, Item } from './model';

const claim = (items: Item[], ...damages: Damage[]) =>
  settleClaim(issuePolicy(items), { cause: 'fire', damages });

describe('issuePolicy', () => {
  it('caps the total payout at twice the insurance sum', () => {
    expect(issuePolicy([{ type: 'sword' }]).remainingCap).toBe(2000);
    expect(issuePolicy([{ type: 'amulet' }, { type: 'staff' }, { type: 'potion' }]).remainingCap).toBe(3600);
  });

  it('insures every component at 250 G, also within a building block', () => {
    expect(issuePolicy([{ type: 'rune' }]).remainingCap).toBe(500);
    expect(issuePolicy([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }]).remainingCap).toBe(1500);
  });
});

describe('settleClaim', () => {
  describe('deductible', () => {
    it('deducts 100 G from the damage', () => {
      expect(claim([{ type: 'sword' }], { itemType: 'sword', amount: 500 })).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });

    it('pays nothing when the damage does not exceed the deductible', () => {
      expect(claim([{ type: 'sword' }], { itemType: 'sword', amount: 100 }).payout).toBe(0);
      expect(claim([{ type: 'sword' }], { itemType: 'sword', amount: 60 })).toEqual({
        payout: 0,
        remainingCap: 2000,
      });
    });

    it('applies once per damage event, not per damaged item', () => {
      const items = [{ type: 'sword' }, { type: 'amulet' }];
      expect(claim(items, { itemType: 'sword', amount: 300 }, { itemType: 'amulet', amount: 200 })).toEqual({
        payout: 400,
        remainingCap: 2800,
      });
    });

    it('pays nothing for an incident without damages', () => {
      expect(claim([{ type: 'sword' }])).toEqual({ payout: 0, remainingCap: 2000 });
    });
  });

  describe('reimbursement rates', () => {
    it('reimburses 50 % of the damage from enchantment level 8', () => {
      const damage = { itemType: 'sword', amount: 500 };
      expect(claim([{ type: 'sword', enchantment: 7 }], damage).payout).toBe(400);
      expect(claim([{ type: 'sword', enchantment: 8 }], damage).payout).toBe(150);
      expect(claim([{ type: 'sword', enchantment: 12 }], damage).payout).toBe(150);
    });

    it('rounds the payout down in the MHPCO\'s favor', () => {
      // 301 / 2 - 100 = 50.5
      expect(claim([{ type: 'sword', enchantment: 8 }], { itemType: 'sword', amount: 301 }).payout).toBe(50);
    });

    it('rounds the payout of the whole event, not each damage', () => {
      const items = [{ type: 'sword', enchantment: 8 }, { type: 'staff', enchantment: 9 }];
      // 150.5 + 150.5 - 100 = 201
      expect(claim(items, { itemType: 'sword', amount: 301 }, { itemType: 'staff', amount: 301 }).payout).toBe(201);
    });

    it('fully reimburses dragon material, even at high enchantment', () => {
      const damage = { itemType: 'sword', amount: 500 };
      expect(claim([{ type: 'sword', material: 'dragon', enchantment: 9 }], damage).payout).toBe(400);
      expect(claim([{ type: 'sword', material: 'Dragonscale', enchantment: 8 }], damage).payout).toBe(400);
      expect(claim([{ type: 'sword', material: 'dragon', enchantment: 2 }], damage).payout).toBe(400);
    });

    it('rates every damage by its own item', () => {
      const items = [{ type: 'sword', enchantment: 8 }, { type: 'amulet', enchantment: 1 }];
      // 400 * 0.5 + 300 - 100
      expect(claim(items, { itemType: 'sword', amount: 400 }, { itemType: 'amulet', amount: 300 }).payout).toBe(400);
    });

    it('settles at the lowest rate when several insured items share the damaged type', () => {
      const damage = { itemType: 'sword', amount: 500 };
      expect(claim([{ type: 'sword', enchantment: 2 }, { type: 'sword', enchantment: 9 }], damage).payout).toBe(150);
      expect(claim([{ type: 'sword', enchantment: 9 }, { type: 'sword', enchantment: 2 }], damage).payout).toBe(150);
    });

    it('does not reimburse damage to items the policy does not cover', () => {
      expect(claim([{ type: 'sword' }], { itemType: 'staff', amount: 500 })).toEqual({
        payout: 0,
        remainingCap: 2000,
      });
      expect(
        claim([{ type: 'sword' }], { itemType: 'sword', amount: 300 }, { itemType: 'staff', amount: 500 }).payout,
      ).toBe(200);
    });
  });

  describe('payout cap', () => {
    it('lets a single payout exceed the insurance value up to the cap', () => {
      expect(claim([{ type: 'potion' }], { itemType: 'potion', amount: 700 })).toEqual({
        payout: 600,
        remainingCap: 200,
      });
    });

    it('limits the payout to the remaining cap', () => {
      expect(claim([{ type: 'potion' }], { itemType: 'potion', amount: 5000 })).toEqual({
        payout: 800,
        remainingCap: 0,
      });
      const used = { items: [{ type: 'potion' }], remainingCap: 200 };
      expect(settleClaim(used, { cause: 'frost', damages: [{ itemType: 'potion', amount: 700 }] })).toEqual({
        payout: 200,
        remainingCap: 0,
      });
    });

    it('pays nothing once the cap is exhausted', () => {
      const exhausted = { items: [{ type: 'potion' }], remainingCap: 0 };
      expect(settleClaim(exhausted, { cause: 'frost', damages: [{ itemType: 'potion', amount: 700 }] })).toEqual({
        payout: 0,
        remainingCap: 0,
      });
    });
  });
});
