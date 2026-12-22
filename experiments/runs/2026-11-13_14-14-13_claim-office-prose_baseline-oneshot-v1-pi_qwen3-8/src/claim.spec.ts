import { describe, expect, it } from 'vitest';
import {
  eventPayout,
  findInsuredItem,
  processClaim,
  reimbursementRate,
  reimburseDamage,
} from './claim.js';
import { insuranceSumFor } from './engine.js';
import type { Incident, Item, Policy } from './domain.js';

function policy(items: Item[]): Policy {
  return { items, insuranceSum: insuranceSumFor(items) };
}

function incident(damages: { itemType: string; amount: number }[]): Incident {
  return { cause: 'fire', damages };
}

const plainSword: Item = { type: 'sword', material: 'steel', enchantment: 3 };
const enchantedStaff: Item = { type: 'staff', material: 'oak', enchantment: 8 };
const dragonSword: Item = { type: 'sword', material: 'dragon', enchantment: 2 };

describe('reimbursement rules', () => {
  it('reimburses ordinary damage fully', () => {
    const p = policy([plainSword]);
    expect(reimbursementRate(findInsuredItem(p, 'sword'))).toBe(1);
    expect(reimburseDamage(p, { itemType: 'sword', amount: 300 })).toBe(300);
  });

  it('reimburses damage to enchantment level >= 8 at 50%', () => {
    const p = policy([enchantedStaff]);
    expect(reimbursementRate(findInsuredItem(p, 'staff'))).toBe(0.5);
    expect(reimburseDamage(p, { itemType: 'staff', amount: 300 })).toBe(150);
  });

  it('rounds halved reimbursements down in the MHPCO favor', () => {
    const p = policy([enchantedStaff]);
    expect(reimburseDamage(p, { itemType: 'staff', amount: 101 })).toBe(50);
  });

  it('reimburses damage to dragon material fully', () => {
    const p = policy([dragonSword]);
    expect(reimbursementRate(findInsuredItem(p, 'sword'))).toBe(1);
    expect(reimburseDamage(p, { itemType: 'sword', amount: 500 })).toBe(500);
  });

  it('prefers the dragon rule over the enchantment rule', () => {
    const p = policy([{ type: 'amulet', material: 'dragon', enchantment: 9 }]);
    expect(reimbursementRate(findInsuredItem(p, 'amulet'))).toBe(1);
  });
});

describe('deductible', () => {
  it('subtracts a 100 G deductible per damage event', () => {
    const p = policy([plainSword]);
    expect(eventPayout(p, incident([{ itemType: 'sword', amount: 300 }]))).toBe(200);
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const p = policy([plainSword]);
    expect(eventPayout(p, incident([{ itemType: 'sword', amount: 50 }]))).toBe(0);
    expect(eventPayout(p, incident([{ itemType: 'sword', amount: 100 }]))).toBe(0);
  });

  it('applies the deductible once per event, not per damaged item', () => {
    const p = policy([plainSword, { type: 'amulet', material: 'silver' }]);
    expect(
      eventPayout(p, incident([
        { itemType: 'sword', amount: 300 },
        { itemType: 'amulet', amount: 200 },
      ])),
    ).toBe(400);
  });
});

describe('policy cap', () => {
  it('caps the total payout at twice the insurance sum', () => {
    const p = policy([plainSword]); // cap 2000
    const first = processClaim(p, incident([{ itemType: 'sword', amount: 2500 }]), 0);
    expect(first).toEqual({ payout: 2000, remainingCap: 0 });
  });

  it('tracks the remaining cap across claims', () => {
    const p = policy([plainSword]); // cap 2000
    const first = processClaim(p, incident([{ itemType: 'sword', amount: 300 }]), 0);
    expect(first).toEqual({ payout: 200, remainingCap: 1800 });

    const second = processClaim(p, incident([{ itemType: 'sword', amount: 300 }]), 200);
    expect(second).toEqual({ payout: 200, remainingCap: 1600 });
  });

  it('pays nothing once the cap is exhausted', () => {
    const p = policy([plainSword]);
    const result = processClaim(p, incident([{ itemType: 'sword', amount: 300 }]), 2000);
    expect(result).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('limits a claim that would exceed the remaining cap', () => {
    const p = policy([plainSword]);
    const result = processClaim(p, incident([{ itemType: 'sword', amount: 2050 }]), 1900);
    expect(result).toEqual({ payout: 100, remainingCap: 0 });
  });
});
