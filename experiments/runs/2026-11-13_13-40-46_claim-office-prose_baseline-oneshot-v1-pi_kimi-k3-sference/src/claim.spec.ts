import { describe, expect, it } from 'vitest';
import { processClaim } from './claim.js';
import type { Policy } from './types.js';

function makePolicy(items: Policy['items']): Policy {
  const values: Record<string, number> = {
    sword: 1000,
    amulet: 600,
    staff: 800,
    potion: 400,
    rune: 250,
    moonstone: 250,
  };
  const sum = items.reduce((acc, item) => acc + (values[item.type] ?? 0), 0);
  return { items, insuranceSum: sum, cap: 2 * sum, paidOut: 0 };
}

describe('processClaim', () => {
  it('applies the 100 G deductible per damage event', () => {
    const policy = makePolicy([{ type: 'amulet' }]);
    const result = processClaim(policy, [{ itemType: 'amulet', amount: 200 }]);
    expect(result.payout).toBe(100);
    expect(result.remainingCap).toBe(1100);
  });

  it('pays nothing when damage is below the deductible', () => {
    const policy = makePolicy([{ type: 'amulet' }]);
    const result = processClaim(policy, [{ itemType: 'amulet', amount: 80 }]);
    expect(result.payout).toBe(0);
    expect(result.remainingCap).toBe(1200);
  });

  it('reimburses enchantment >= 8 damage at 50%', () => {
    const policy = makePolicy([{ type: 'staff', enchantment: 8 }]);
    const result = processClaim(policy, [{ itemType: 'staff', amount: 400 }]);
    // 400 * 0.5 = 200, minus 100 deductible = 100
    expect(result.payout).toBe(100);
  });

  it('fully reimburses dragon material items even with high enchantment', () => {
    const policy = makePolicy([{ type: 'sword', material: 'dragon', enchantment: 9 }]);
    const result = processClaim(policy, [{ itemType: 'sword', amount: 500 }]);
    // full 500, minus 100 deductible = 400
    expect(result.payout).toBe(400);
  });

  it('caps the total payout at twice the insurance sum', () => {
    const policy = makePolicy([{ type: 'potion' }]); // cap 800
    const first = processClaim(policy, [{ itemType: 'potion', amount: 900 }]);
    expect(first.payout).toBe(800);
    expect(first.remainingCap).toBe(0);
    const second = processClaim(policy, [{ itemType: 'potion', amount: 900 }]);
    expect(second.payout).toBe(0);
    expect(second.remainingCap).toBe(0);
  });

  it('tracks the remaining cap across multiple claims', () => {
    const policy = makePolicy([{ type: 'amulet' }]); // cap 1200
    const first = processClaim(policy, [{ itemType: 'amulet', amount: 200 }]);
    expect(first).toEqual({ payout: 100, remainingCap: 1100 });
    const second = processClaim(policy, [{ itemType: 'amulet', amount: 250 }]);
    expect(second).toEqual({ payout: 150, remainingCap: 950 });
  });

  it('applies the deductible once per event across multiple damages', () => {
    const policy = makePolicy([{ type: 'sword' }, { type: 'rune' }]);
    const result = processClaim(policy, [
      { itemType: 'sword', amount: 100 },
      { itemType: 'rune', amount: 100 },
    ]);
    // total 200 - 100 deductible = 100
    expect(result.payout).toBe(100);
  });

  it('ignores damages to items not covered by the policy', () => {
    const policy = makePolicy([{ type: 'sword' }]);
    const result = processClaim(policy, [{ itemType: 'amulet', amount: 300 }]);
    expect(result.payout).toBe(0);
  });
});
