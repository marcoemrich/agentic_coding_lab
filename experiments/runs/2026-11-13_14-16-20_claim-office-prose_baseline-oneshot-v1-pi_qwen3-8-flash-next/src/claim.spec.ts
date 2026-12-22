import { describe, expect, it } from 'vitest';
import { createPolicy, DEDUCTIBLE, processClaim, reimbursementRate } from './claim.js';
import type { Incident, ItemSpec } from './types.js';

const incident = (damages: { itemType: string; amount: number }[]): Incident => ({
  cause: 'test',
  damages,
});

const sword = (overrides: Partial<ItemSpec> = {}): ItemSpec => ({
  type: 'sword',
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

describe('createPolicy', () => {
  it('caps a policy at twice the insurance sum', () => {
    const policy = createPolicy([sword()]);
    expect(policy.insuredValue).toBe(1000);
    expect(policy.cap).toBe(2000);
    expect(policy.remainingCap).toBe(2000);
  });

  it('sums the insurance values of all insured items', () => {
    const policy = createPolicy([sword(), sword({ type: 'amulet' }), { type: 'rune' }]);
    expect(policy.insuredValue).toBe(1850);
    expect(policy.cap).toBe(3700);
  });
});

describe('reimbursementRate', () => {
  const policy = createPolicy([
    sword(),
    sword({ type: 'amulet', material: 'dragon', enchantment: 10 }),
    sword({ type: 'staff', enchantment: 8 }),
    sword({ type: 'potion' }),
  ]);

  it('is null for item types the policy does not insure', () => {
    expect(reimbursementRate(policy, 'rune')).toBeNull();
  });

  it('is 50% for items with enchantment level >= 8', () => {
    expect(reimbursementRate(policy, 'staff')).toBe(0.5);
  });

  it('is full below enchantment level 8', () => {
    expect(reimbursementRate(policy, 'sword')).toBe(1);
    expect(reimbursementRate(policy, 'potion')).toBe(1);
  });

  it('is full for dragon material, even at enchantment >= 8 (dragon prevails)', () => {
    expect(reimbursementRate(policy, 'amulet')).toBe(1);
  });
});

describe('processClaim', () => {
  it('applies a deductible of 100 G per damage event', () => {
    const policy = createPolicy([sword()]);
    // 200 covered - 100 deductible = 100 payout
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 200 }]))).toEqual({
      payout: 100,
      remainingCap: 1900,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = createPolicy([sword()]);
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 90 }]))).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it('reimburses enchantment >= 8 items at 50% of the damage', () => {
    const policy = createPolicy([sword({ enchantment: 8 })]);
    // floor(500 * 0.5) = 250 covered - 100 = 150
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 500 }]))).toEqual({
      payout: 150,
      remainingCap: 1850,
    });
  });

  it('reimburses dragon material in full', () => {
    const policy = createPolicy([sword({ type: 'amulet', material: 'dragon' })]);
    // 600 covered - 100 = 500, cap 1200
    expect(processClaim(policy, incident([{ itemType: 'amulet', amount: 600 }]))).toEqual({
      payout: 500,
      remainingCap: 700,
    });
  });

  it('ignores damage to items not covered by the policy', () => {
    const policy = createPolicy([sword()]);
    expect(processClaim(policy, incident([{ itemType: 'staff', amount: 999 }]))).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it('applies the deductible once per incident across several damaged items', () => {
    const policy = createPolicy([sword(), sword({ type: 'potion' })]);
    // 200 + 200 = 400 covered, one deductible: 300 payout
    expect(
      processClaim(policy, incident([{ itemType: 'sword', amount: 200 }, { itemType: 'potion', amount: 200 }])),
    ).toEqual({
      payout: 300,
      remainingCap: 2500,
    });
  });

  it('caps the payout at twice the insurance sum, shared across claims', () => {
    const policy = createPolicy([sword()]); // cap 2000
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 1500 }]))).toEqual({
      payout: 1400,
      remainingCap: 600,
    });
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 1500 }]))).toEqual({
      payout: 600,
      remainingCap: 0,
    });
    expect(processClaim(policy, incident([{ itemType: 'sword', amount: 500 }]))).toEqual({
      payout: 0,
      remainingCap: 0,
    });
  });

  it('handles an incident with no damages', () => {
    const policy = createPolicy([sword()]);
    expect(processClaim(policy, incident([]))).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('exports the deductible constant for reference', () => {
    expect(DEDUCTIBLE).toBe(100);
  });
});
