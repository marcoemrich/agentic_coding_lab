import { describe, expect, it } from 'vitest';
import { createPolicy, settleClaim } from './claim';
import type { Damage, Incident, Item } from './types';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const incident = (...damages: Damage[]): Incident => ({ cause: 'fire', damages });
const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });

describe('createPolicy', () => {
  it.each([
    ['sword', 1000],
    ['amulet', 600],
    ['staff', 800],
    ['potion', 400],
    ['rune', 250],
    ['moonstone', 250],
  ])('insures a %s at %i G', (type, insuranceValue) => {
    expect(createPolicy([item(type)]).insuranceSum).toBe(insuranceValue);
  });

  it('caps the total payout at twice the insurance sum', () => {
    const policy = createPolicy([item('sword'), item('amulet')]);
    expect(policy.insuranceSum).toBe(1600);
    expect(policy.remainingCap).toBe(3200);
  });

  it('insures every component of a building block at its full value', () => {
    expect(createPolicy([item('rune'), item('rune'), item('rune')]).insuranceSum).toBe(750);
  });
});

describe('settleClaim', () => {
  it('pays the damage minus the deductible of 100 G', () => {
    const policy = createPolicy([item('amulet')]);
    expect(settleClaim(policy, incident(damage('amulet', 200)))).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = createPolicy([item('amulet')]);
    expect(settleClaim(policy, incident(damage('amulet', 100)))).toEqual({
      payout: 0,
      remainingCap: 1200,
    });
    expect(settleClaim(policy, incident(damage('amulet', 40))).payout).toBe(0);
  });

  it('pays nothing for an incident without damages', () => {
    const policy = createPolicy([item('amulet')]);
    expect(settleClaim(policy, incident())).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('applies the deductible once per incident, not per damaged item', () => {
    const policy = createPolicy([item('sword'), item('amulet')]);
    const result = settleClaim(policy, incident(damage('sword', 300), damage('amulet', 200)));
    expect(result).toEqual({ payout: 400, remainingCap: 2800 });
  });

  it('does not reimburse damage to items the policy does not cover', () => {
    const policy = createPolicy([item('sword')]);
    const result = settleClaim(policy, incident(damage('sword', 300), damage('staff', 500)));
    expect(result.payout).toBe(200);
  });

  describe('highly enchanted items', () => {
    it('reimburses 50 % of the damage from enchantment level 8', () => {
      const policy = createPolicy([item('sword', { enchantment: 8 })]);
      expect(settleClaim(policy, incident(damage('sword', 300))).payout).toBe(50); // 150 - 100
    });

    it('reimburses fully below enchantment level 8', () => {
      const policy = createPolicy([item('sword', { enchantment: 7 })]);
      expect(settleClaim(policy, incident(damage('sword', 300))).payout).toBe(200);
    });

    it('reduces only the damage to the highly enchanted item', () => {
      const policy = createPolicy([item('sword', { enchantment: 9 }), item('amulet')]);
      const result = settleClaim(policy, incident(damage('sword', 300), damage('amulet', 200)));
      expect(result.payout).toBe(250); // 150 + 200 - 100
    });

    it('rounds the payout down to whole G', () => {
      const policy = createPolicy([item('sword', { enchantment: 8 })]);
      expect(settleClaim(policy, incident(damage('sword', 301))).payout).toBe(50); // 150.5 - 100
    });

    it('rounds only once, at the end', () => {
      const policy = createPolicy([item('sword', { enchantment: 8 }), item('staff', { enchantment: 8 })]);
      const result = settleClaim(policy, incident(damage('sword', 301), damage('staff', 301)));
      expect(result.payout).toBe(201); // 150.5 + 150.5 - 100
    });
  });

  describe('dragon material', () => {
    it('reimburses fully even at high enchantment', () => {
      const policy = createPolicy([item('sword', { material: 'dragon', enchantment: 9 })]);
      expect(settleClaim(policy, incident(damage('sword', 300))).payout).toBe(200);
    });

    it('still applies the deductible', () => {
      const policy = createPolicy([item('sword', { material: 'dragon' })]);
      expect(settleClaim(policy, incident(damage('sword', 300))).payout).toBe(200);
    });

    it.each(['Dragon', 'dragonscale', 'dragon bone'])('recognizes the material "%s"', (material) => {
      const policy = createPolicy([item('staff', { material, enchantment: 8 })]);
      expect(settleClaim(policy, incident(damage('staff', 300))).payout).toBe(200);
    });
  });

  describe('several items of the damaged type', () => {
    it('applies the least favorable reimbursement rate', () => {
      const policy = createPolicy([item('sword'), item('sword', { enchantment: 8 })]);
      expect(settleClaim(policy, incident(damage('sword', 300))).payout).toBe(50);
    });
  });

  describe('payout cap', () => {
    it('cuts the payout down to the remaining cap', () => {
      const policy = { ...createPolicy([item('potion')]), remainingCap: 200 };
      expect(settleClaim(policy, incident(damage('potion', 500)))).toEqual({
        payout: 200,
        remainingCap: 0,
      });
    });

    it('pays nothing once the cap is exhausted', () => {
      const policy = { ...createPolicy([item('potion')]), remainingCap: 0 };
      expect(settleClaim(policy, incident(damage('potion', 500)))).toEqual({
        payout: 0,
        remainingCap: 0,
      });
    });

    it('allows a single payout up to twice the insurance sum', () => {
      const policy = createPolicy([item('potion')]);
      expect(settleClaim(policy, incident(damage('potion', 5000)))).toEqual({
        payout: 800,
        remainingCap: 0,
      });
    });
  });
});
