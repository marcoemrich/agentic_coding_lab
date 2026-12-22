import { describe, expect, it } from 'vitest';

import { DEDUCTIBLE, Policy, isDragonMaterial, processClaim, reimbursementFor } from './claims.js';
import type { Incident, Item } from './types.js';

function incident(damages: { itemType: string; amount: number }[]): Incident {
  return { cause: 'fire', damages };
}

describe('policy', () => {
  it('caps the payout at twice the insurance sum', () => {
    const policy = new Policy([{ type: 'sword' }]);
    expect(policy.insuranceSum).toBe(1000);
    expect(policy.cap).toBe(2000);
  });

  it('sums the insured values of all items', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'rune' }, { type: 'rune' }]);
    expect(policy.insuranceSum).toBe(1500);
    expect(policy.cap).toBe(3000);
  });
});

describe('reimbursement of damages', () => {
  it('reimburses ordinary damage in full', () => {
    const policy = new Policy([{ type: 'amulet', material: 'silver', enchantment: 2 }]);
    expect(reimbursementFor(policy, { itemType: 'amulet', amount: 200 })).toBe(200);
  });

  it('reimburses highly enchanted damage at 50 %', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 8 }]);
    expect(reimbursementFor(policy, { itemType: 'sword', amount: 200 })).toBe(100);
  });

  it('reimburses highly enchanted damage at 50 % also above level 8', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 12 }]);
    expect(reimbursementFor(policy, { itemType: 'sword', amount: 201 })).toBe(100);
  });

  it('reimburses dragon material in full', () => {
    const policy = new Policy([{ type: 'sword', material: 'dragonscale' }]);
    expect(reimbursementFor(policy, { itemType: 'sword', amount: 500 })).toBe(500);
  });

  it('detects dragon material case insensitively', () => {
    expect(isDragonMaterial('Dragonbone')).toBe(true);
    expect(isDragonMaterial('steel')).toBe(false);
    expect(isDragonMaterial(undefined)).toBe(false);
  });
});

describe('claims', () => {
  it('applies the deductible per damage event', () => {
    const policy = new Policy([{ type: 'amulet', material: 'silver', enchantment: 2 }]);
    const outcome = processClaim(policy, incident([{ itemType: 'amulet', amount: 200 }]));
    expect(outcome.payout).toBe(200 - DEDUCTIBLE);
    expect(outcome.remainingCap).toBe(1200 - 100);
  });

  it('never pays out a negative amount', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    const outcome = processClaim(policy, incident([{ itemType: 'amulet', amount: 50 }]));
    expect(outcome.payout).toBe(0);
  });

  it('pays out nothing without damages', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    const outcome = processClaim(policy, incident([]));
    expect(outcome.payout).toBe(0);
    expect(outcome.remainingCap).toBe(1200);
  });

  it('caps the payout of a policy', () => {
    const policy = new Policy([{ type: 'potion' }]);
    const outcome = processClaim(policy, incident([{ itemType: 'potion', amount: 5000 }]));
    expect(outcome.payout).toBe(800);
    expect(outcome.remainingCap).toBe(0);
  });

  it('reduces the remaining cap over several claims', () => {
    const policy = new Policy([{ type: 'amulet', material: 'silver', enchantment: 2 }]);
    const first = processClaim(policy, incident([{ itemType: 'amulet', amount: 200 }]));
    const second = processClaim(policy, incident([{ itemType: 'amulet', amount: 250 }]));
    expect(first).toEqual({ payout: 100, remainingCap: 1100 });
    expect(second).toEqual({ payout: 150, remainingCap: 950 });
  });

  it('adds up the damages of one incident before deducting the deductible', () => {
    const policy = new Policy([
      { type: 'sword', enchantment: 9 },
      { type: 'potion' },
    ]);
    const outcome = processClaim(
      policy,
      incident([
        { itemType: 'sword', amount: 400 },
        { itemType: 'potion', amount: 300 },
      ]),
    );
    // 200 (half of 400) + 300 - 100 deductible
    expect(outcome.payout).toBe(400);
  });
});
