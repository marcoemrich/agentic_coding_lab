import { describe, expect, it } from 'vitest';
import type { InsuredItem, Policy } from './office.js';
import { processClaim } from './claims.js';
import { createPolicy } from './office.js';

function item(over: Partial<InsuredItem> & { type: string }): InsuredItem {
  return { material: 'steel', enchantment: 0, cursed: false, ...over };
}

const sword = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'sword', ...over });
const amulet = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'amulet', ...over });
const potion = (over: Partial<InsuredItem> = {}): InsuredItem => item({ type: 'potion', ...over });

function damages(entries: Array<[string, number]>): { damages: Array<{ itemType: string; amount: number }> } {
  return { damages: entries.map(([itemType, amount]) => ({ itemType, amount })) };
}

describe('policies', () => {
  it('insures the sum of the item values', () => {
    const policy = createPolicy([sword(), potion()]);
    expect(policy.insuredSum).toBe(1400);
  });

  it('caps the total payout at twice the insured sum', () => {
    const policy = createPolicy([potion()]); // 400 insured
    expect(policy.remainingCap).toBe(800);
    const policy2 = createPolicy([sword(), amulet(), potion()]);
    expect(policy2.remainingCap).toBe(2 * 2000);
  });
});

describe('claim payouts', () => {
  it('reimburses ordinary damage in full, minus the 100 G deductible', () => {
    const policy = createPolicy([amulet()]); // cap 1200
    expect(processClaim(policy, { cause: 'fire', ...damages([['amulet', 200]]) })).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = createPolicy([amulet()]);
    expect(processClaim(policy, { cause: 'fire', ...damages([['amulet', 100]]) })).toEqual({
      payout: 0,
      remainingCap: 1200,
    });
  });

  it('applies the deductible once per damage event, not per entry', () => {
    const policy = createPolicy([amulet()]);
    // 200 total damage, one deductible: 200 - 100 = 100 (not 0)
    expect(processClaim(policy, { cause: 'fire', ...damages([['amulet', 100], ['amulet', 100]]) })).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it('reimburses items with enchantment level 8 at 50 %', () => {
    const policy = createPolicy([sword({ enchantment: 8 })]); // cap 2000
    expect(processClaim(policy, { cause: 'spell mishap', ...damages([['sword', 400]]) })).toEqual({
      payout: 100, // 200 - 100
      remainingCap: 1900,
    });
  });

  it('reimburses items with enchantment level 7 in full', () => {
    const policy = createPolicy([sword({ enchantment: 7 })]);
    expect(processClaim(policy, { cause: 'spell mishap', ...damages([['sword', 400]]) })).toEqual({
      payout: 300,
      remainingCap: 1700,
    });
  });

  it('reimburses dragon-made items in full', () => {
    const policy = createPolicy([amulet({ material: 'dragon' })]);
    expect(processClaim(policy, { cause: 'bite', ...damages([['amulet', 300]]) })).toEqual({
      payout: 200,
      remainingCap: 1000,
    });
  });

  it('reimburses a dragon-made item in full even when it is heavily enchanted', () => {
    const policy = createPolicy([amulet({ material: 'dragon', enchantment: 9 })]);
    expect(processClaim(policy, { cause: 'bite', ...damages([['amulet', 300]]) })).toEqual({
      payout: 200, // full, not 50 %
      remainingCap: 1000,
    });
  });

  it('rounds the payout down, in the MHPCO\'s favor', () => {
    const policy = createPolicy([sword({ enchantment: 8 })]);
    // 301 * 0.5 = 150.5 → 150.5 - 100 = 50.5 → 50
    expect(processClaim(policy, { cause: 'spell mishap', ...damages([['sword', 301]]) })).toEqual({
      payout: 50,
      remainingCap: 1950,
    });
  });

  it('mixes reimbursement rates within one incident', () => {
    const policy = createPolicy([sword({ enchantment: 8 }), potion()]); // cap 2800
    // 400 * 0.5 + 400 = 600 → 600 - 100 = 500
    expect(
      processClaim(policy, {
        cause: 'chaos',
        ...damages([['sword', 400], ['potion', 400]]),
      }),
    ).toEqual({ payout: 500, remainingCap: 2300 });
  });

  it('pays nothing for an incident with no damages', () => {
    const policy = createPolicy([amulet()]);
    expect(processClaim(policy, { cause: 'nothing happened', ...damages([]) })).toEqual({
      payout: 0,
      remainingCap: 1200,
    });
  });
});

describe('the policy cap', () => {
  function potionPolicy(): Policy {
    return createPolicy([potion()]); // insured 400, cap 800
  }

  it('shrinks with every payout', () => {
    const policy = potionPolicy();
    expect(processClaim(policy, { cause: 'fire', ...damages([['potion', 600]]) })).toEqual({
      payout: 500,
      remainingCap: 300,
    });
    expect(processClaim(policy, { cause: 'fire', ...damages([['potion', 600]]) })).toEqual({
      payout: 300,
      remainingCap: 0,
    });
    expect(processClaim(policy, { cause: 'fire', ...damages([['potion', 600]]) })).toEqual({
      payout: 0,
      remainingCap: 0,
    });
  });

  it('cuts a single payout to what remains of the cap', () => {
    const policy = potionPolicy();
    expect(processClaim(policy, { cause: 'catastrophe', ...damages([['potion', 10000]]) })).toEqual({
      payout: 800,
      remainingCap: 0,
    });
  });

  it('never lets the cap go negative', () => {
    const policy = potionPolicy();
    processClaim(policy, { cause: 'fire', ...damages([['potion', 10000]]) });
    processClaim(policy, { cause: 'more fire', ...damages([['potion', 10000]]) });
    expect(policy.remainingCap).toBe(0);
  });
});
