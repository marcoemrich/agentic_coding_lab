import { describe, expect, it } from 'vitest';
import { assessClaim, payoutCap, reimbursementPercent } from './claims';
import type { Policy } from './claims';
import type { Item } from './types';

const policyFor = (items: Item[], remainingCap = 10_000): Policy => ({ items, remainingCap });

describe('reimbursementPercent', () => {
  it('reimburses ordinary items fully', () => {
    expect(reimbursementPercent({ type: 'sword', material: 'steel', enchantment: 7 })).toBe(100);
    expect(reimbursementPercent({ type: 'sword' })).toBe(100);
  });

  it('reimburses items from enchantment level 8 at 50 %', () => {
    expect(reimbursementPercent({ type: 'sword', enchantment: 8 })).toBe(50);
  });

  it('reimburses dragon material fully even when highly enchanted', () => {
    expect(reimbursementPercent({ type: 'sword', material: 'dragon', enchantment: 9 })).toBe(100);
  });

  it.each(['Dragon', 'dragonscale', 'dragon bone', 'red-dragon hide'])(
    'recognizes %s as dragon material',
    (material) => {
      expect(reimbursementPercent({ type: 'sword', material, enchantment: 9 })).toBe(100);
    },
  );

  it('does not mistake snapdragon for dragon material', () => {
    expect(reimbursementPercent({ type: 'potion', material: 'snapdragon', enchantment: 9 })).toBe(
      50,
    );
  });
});

describe('payoutCap', () => {
  it('is twice the insurance sum', () => {
    expect(payoutCap(1000)).toBe(2000);
  });
});

describe('assessClaim', () => {
  it('pays the damage less the deductible', () => {
    const policy = policyFor([{ type: 'amulet' }], 1200);
    expect(assessClaim(policy, [{ itemType: 'amulet', amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = policyFor([{ type: 'amulet' }], 1200);
    expect(assessClaim(policy, [{ itemType: 'amulet', amount: 100 }])).toEqual({
      payout: 0,
      remainingCap: 1200,
    });
    expect(assessClaim(policy, [{ itemType: 'amulet', amount: 40 }]).payout).toBe(0);
  });

  it('pays nothing for an event without damages', () => {
    expect(assessClaim(policyFor([{ type: 'amulet' }]), []).payout).toBe(0);
  });

  it('applies the deductible once per event, not per damaged item', () => {
    const policy = policyFor([{ type: 'amulet' }, { type: 'sword' }]);
    const damages = [
      { itemType: 'amulet', amount: 200 },
      { itemType: 'sword', amount: 300 },
    ];
    expect(assessClaim(policy, damages).payout).toBe(400);
  });

  it('reimburses half the damage to a highly enchanted item before the deductible', () => {
    const policy = policyFor([{ type: 'staff', enchantment: 8 }]);
    expect(assessClaim(policy, [{ itemType: 'staff', amount: 600 }]).payout).toBe(200);
  });

  it('reimburses damage to dragon material fully', () => {
    const policy = policyFor([{ type: 'staff', material: 'dragon', enchantment: 9 }]);
    expect(assessClaim(policy, [{ itemType: 'staff', amount: 600 }]).payout).toBe(500);
  });

  it('applies the rate of each damaged item', () => {
    const policy = policyFor([{ type: 'staff', enchantment: 8 }, { type: 'sword' }]);
    const damages = [
      { itemType: 'staff', amount: 600 },
      { itemType: 'sword', amount: 300 },
    ];
    expect(assessClaim(policy, damages).payout).toBe(500);
  });

  it('rounds the payout down in favor of the MHPCO', () => {
    const policy = policyFor([{ type: 'staff', enchantment: 8 }]);
    // 301 * 0.5 = 150.5, - 100 = 50.5
    expect(assessClaim(policy, [{ itemType: 'staff', amount: 301 }]).payout).toBe(50);
  });

  it('rounds only the final amount', () => {
    const policy = policyFor([{ type: 'staff', enchantment: 8 }]);
    const damages = [
      { itemType: 'staff', amount: 301 },
      { itemType: 'staff', amount: 301 },
    ];
    // 150.5 + 150.5 - 100
    expect(assessClaim(policy, damages).payout).toBe(201);
  });

  it('does not reimburse damage to item types the policy does not cover', () => {
    const policy = policyFor([{ type: 'amulet' }]);
    const damages = [
      { itemType: 'sword', amount: 900 },
      { itemType: 'amulet', amount: 150 },
    ];
    expect(assessClaim(policy, damages).payout).toBe(50);
  });

  it('settles at the lowest rate among insured items of the damaged type', () => {
    const policy = policyFor([
      { type: 'sword', material: 'dragon' },
      { type: 'sword', enchantment: 9 },
    ]);
    expect(assessClaim(policy, [{ itemType: 'sword', amount: 400 }]).payout).toBe(100);
  });

  it('limits the payout to the remaining cap', () => {
    const policy = policyFor([{ type: 'potion' }], 200);
    expect(assessClaim(policy, [{ itemType: 'potion', amount: 500 }])).toEqual({
      payout: 200,
      remainingCap: 0,
    });
  });

  it('pays nothing once the cap is exhausted', () => {
    const policy = policyFor([{ type: 'potion' }], 0);
    expect(assessClaim(policy, [{ itemType: 'potion', amount: 500 }])).toEqual({
      payout: 0,
      remainingCap: 0,
    });
  });
});
