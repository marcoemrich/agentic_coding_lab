import { describe, expect, it } from 'vitest';
import { insuranceSum, issuePolicy, settleClaim } from './claim';
import type { ItemType } from './price-list';
import type { Damage, Incident, Item } from './scenario';

const item = (type: ItemType, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const incident = (...damages: Damage[]): Incident => ({ cause: 'fire', damages });

describe('insuranceSum', () => {
  it.each<[ItemType, number]>([
    ['sword', 1000],
    ['amulet', 600],
    ['staff', 800],
    ['potion', 400],
    ['rune', 250],
    ['moonstone', 250],
  ])('insures a %s at %i G', (type, value) => {
    expect(insuranceSum([item(type)])).toBe(value);
  });

  it('adds up the insurance values of all items, blocks or not', () => {
    expect(insuranceSum([item('sword'), item('rune'), item('rune'), item('rune')])).toBe(1750);
  });
});

describe('issuePolicy', () => {
  it('caps the total payout at twice the insurance sum', () => {
    expect(issuePolicy([item('amulet')]).remainingCap).toBe(1200);
  });
});

describe('settleClaim', () => {
  it('pays the damage less the deductible of 100 G', () => {
    const policy = issuePolicy([item('amulet')]);

    expect(settleClaim(policy, incident({ itemType: 'amulet', amount: 200 }))).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = issuePolicy([item('amulet')]);

    expect(settleClaim(policy, incident({ itemType: 'amulet', amount: 100 })).payout).toBe(0);
    expect(settleClaim(policy, incident({ itemType: 'amulet', amount: 40 }))).toEqual({
      payout: 0,
      remainingCap: 1200,
    });
  });

  it('pays nothing for an incident without damages', () => {
    expect(settleClaim(issuePolicy([item('amulet')]), incident())).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('applies the deductible once per damage event, not per damage', () => {
    const policy = issuePolicy([item('sword'), item('amulet')]);
    const damages = incident({ itemType: 'sword', amount: 300 }, { itemType: 'amulet', amount: 200 });

    expect(settleClaim(policy, damages)).toEqual({ payout: 400, remainingCap: 2800 });
  });

  describe('enchantment level 8 and above', () => {
    it('reimburses 50 % of the damage amount, then deducts the deductible', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 })]);

      // 500 * 0.5 - 100
      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 500 })).payout).toBe(150);
    });

    it('reimburses fully below level 8', () => {
      const policy = issuePolicy([item('sword', { enchantment: 7 })]);

      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 500 })).payout).toBe(400);
    });

    it('rounds the payout down to whole G', () => {
      const policy = issuePolicy([item('sword', { enchantment: 9 })]);

      // 301 * 0.5 - 100 = 50.5
      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 301 })).payout).toBe(50);
    });

    it('halves only the damage to the highly enchanted item', () => {
      const policy = issuePolicy([item('sword', { enchantment: 8 }), item('amulet')]);
      const damages = incident({ itemType: 'sword', amount: 400 }, { itemType: 'amulet', amount: 300 });

      // 400 * 0.5 + 300 - 100
      expect(settleClaim(policy, damages).payout).toBe(400);
    });
  });

  describe('dragon material', () => {
    it('is fully reimbursed even at enchantment level 8 and above', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon', enchantment: 9 })]);

      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 500 })).payout).toBe(400);
    });

    it.each(['dragon', 'Dragon', 'dragonscale', 'dragon bone'])('recognizes material "%s"', (material) => {
      const policy = issuePolicy([item('staff', { material, enchantment: 8 })]);

      expect(settleClaim(policy, incident({ itemType: 'staff', amount: 300 })).payout).toBe(200);
    });

    it('still deducts the deductible', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon' })]);

      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 300 })).payout).toBe(200);
    });
  });

  describe('damages the policy cannot attribute to a single item', () => {
    it('does not reimburse item types the policy does not cover', () => {
      const policy = issuePolicy([item('amulet')]);
      const damages = incident({ itemType: 'sword', amount: 900 }, { itemType: 'amulet', amount: 250 });

      expect(settleClaim(policy, damages).payout).toBe(150);
    });

    it('assumes the lowest reimbursement among several items of the type', () => {
      const policy = issuePolicy([item('sword', { material: 'dragon', enchantment: 9 }), item('sword', { enchantment: 8 })]);

      expect(settleClaim(policy, incident({ itemType: 'sword', amount: 500 })).payout).toBe(150);
    });
  });

  describe('payout cap', () => {
    it('limits the payout to what is left of the cap', () => {
      const policy = { ...issuePolicy([item('potion')]), remainingCap: 200 };

      expect(settleClaim(policy, incident({ itemType: 'potion', amount: 500 }))).toEqual({
        payout: 200,
        remainingCap: 0,
      });
    });

    it('limits a single claim to twice the insurance sum', () => {
      const policy = issuePolicy([item('potion')]);

      expect(settleClaim(policy, incident({ itemType: 'potion', amount: 5000 }))).toEqual({
        payout: 800,
        remainingCap: 0,
      });
    });

    it('pays nothing once the cap is exhausted', () => {
      const policy = { ...issuePolicy([item('potion')]), remainingCap: 0 };

      expect(settleClaim(policy, incident({ itemType: 'potion', amount: 500 }))).toEqual({
        payout: 0,
        remainingCap: 0,
      });
    });
  });
});
