import { describe, expect, it } from 'vitest';
import { createPolicy, processClaim, type Policy } from './claims.js';
import type { Damage, Item } from './types.js';

function policyFor(items: Item[]): Policy {
  const sum = items.reduce((total, item) => total + valueOf(item.type), 0);
  return createPolicy(items, sum);
}

function valueOf(type: string): number {
  const values: Record<string, number> = {
    sword: 1000,
    amulet: 600,
    staff: 800,
    potion: 400,
    rune: 250,
    moonstone: 250,
  };
  return values[type] ?? 0;
}

function claim(policy: Policy, damages: Damage[]) {
  return processClaim(policy, damages);
}

describe('deductible', () => {
  it('subtracts 100 G per damaged item', () => {
    const policy = policyFor([{ type: 'sword' }, { type: 'amulet' }]);
    const result = claim(policy, [
      { itemType: 'sword', amount: 500 },
      { itemType: 'amulet', amount: 300 },
    ]);
    expect(result.payout).toBe(600);
    expect(result.remainingCap).toBe(2600);
  });

  it('never pays out a negative amount', () => {
    const policy = policyFor([{ type: 'sword' }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 50 }]).payout).toBe(0);
  });

  it('charges the deductible once per damage entry of the same type', () => {
    const policy = policyFor([{ type: 'sword' }, { type: 'sword' }]);
    const result = claim(policy, [
      { itemType: 'sword', amount: 1500 },
      { itemType: 'sword', amount: 800 },
    ]);
    expect(result.payout).toBe(2100);
  });
});

describe('special reimbursement clauses', () => {
  it('reimburses 50 % for enchantment level 8 and above', () => {
    const policy = policyFor([{ type: 'sword', enchantment: 9 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
  });

  it('does not apply the clause below enchantment 8', () => {
    const policy = policyFor([{ type: 'sword', enchantment: 7 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }]).payout).toBe(900);
  });

  it('fully reimburses dragon material', () => {
    const policy = policyFor([{ type: 'sword', material: 'dragon' }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 800 }]).payout).toBe(700);
  });

  it('lets the high enchantment clause win over dragon material', () => {
    const policy = policyFor([{ type: 'sword', material: 'dragon', enchantment: 9 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
  });
});

describe('policy cap', () => {
  it('caps the total payout at twice the insurance sum', () => {
    const policy = policyFor([{ type: 'sword' }]);
    const first = claim(policy, [{ itemType: 'sword', amount: 1500 }]);
    expect(first.payout).toBe(1400);
    expect(first.remainingCap).toBe(600);

    const second = claim(policy, [{ itemType: 'sword', amount: 1500 }]);
    expect(second.payout).toBe(600);
    expect(second.remainingCap).toBe(0);

    const third = claim(policy, [{ itemType: 'sword', amount: 1500 }]);
    expect(third.payout).toBe(0);
    expect(third.remainingCap).toBe(0);
  });
});

describe('damage validation', () => {
  it('rejects damage to an item not covered by the policy', () => {
    const policy = policyFor([{ type: 'sword' }]);
    expect(() => claim(policy, [{ itemType: 'amulet', amount: 200 }])).toThrow(
      /uninsured item/,
    );
  });

  it('rejects more damages of a type than the policy covers', () => {
    const policy = policyFor([{ type: 'sword' }]);
    expect(() =>
      claim(policy, [
        { itemType: 'sword', amount: 200 },
        { itemType: 'sword', amount: 200 },
      ]),
    ).toThrow(/uninsured item/);
  });

  it('rejects negative damage amounts', () => {
    const policy = policyFor([{ type: 'sword' }]);
    expect(() => claim(policy, [{ itemType: 'sword', amount: -200 }])).toThrow(
      /Negative damage/,
    );
  });
});
