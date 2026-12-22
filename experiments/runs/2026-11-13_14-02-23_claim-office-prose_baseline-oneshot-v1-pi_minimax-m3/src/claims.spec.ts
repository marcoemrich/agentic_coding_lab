import { describe, expect, it } from 'vitest';
import { buildPolicy } from './pricing.js';
import { coveredAmount, processClaim, reimbursementFor } from './claims.js';

function swordPolicy(enchantment = 3, material = 'steel') {
  return buildPolicy([{ type: 'sword', material, enchantment, cursed: false }]);
}

describe('claim reimbursement', () => {
  it('reimburses ordinary damage in full', () => {
    expect(reimbursementFor(swordPolicy(), { itemType: 'sword', amount: 500 })).toBe(500);
  });

  it('reimburses half of the damage of highly enchanted items', () => {
    expect(reimbursementFor(swordPolicy(8), { itemType: 'sword', amount: 301 })).toBe(150);
  });

  it('reimburses dragon material in full', () => {
    expect(reimbursementFor(swordPolicy(9, 'dragonbone'), { itemType: 'sword', amount: 300 })).toBe(300);
  });

  it('sums the damages of an incident', () => {
    const policy = buildPolicy([{ type: 'sword' }, { type: 'amulet' }]);
    const covered = coveredAmount(policy, {
      cause: 'fire',
      damages: [
        { itemType: 'sword', amount: 100 },
        { itemType: 'amulet', amount: 50 },
      ],
    });
    expect(covered).toBe(150);
  });
});

describe('claim processing', () => {
  it('applies the deductible of 100 G per damage event', () => {
    const policy = swordPolicy();
    const outcome = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 500 }],
    });
    expect(outcome.payout).toBe(400);
    expect(outcome.remainingCap).toBe(1600);
  });

  it('never pays out a negative amount', () => {
    const policy = swordPolicy();
    const outcome = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 50 }],
    });
    expect(outcome.payout).toBe(0);
    expect(outcome.remainingCap).toBe(2000);
  });

  it('caps the total payout at twice the insurance sum', () => {
    const policy = swordPolicy();
    const first = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 1500 }],
    });
    expect(first.payout).toBe(1400);
    expect(first.remainingCap).toBe(600);

    const second = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 1500 }],
    });
    expect(second.payout).toBe(600);
    expect(second.remainingCap).toBe(0);
  });

  it('keeps the remaining cap across several claims', () => {
    const policy = swordPolicy();
    processClaim(policy, { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] });
    const second = processClaim(policy, {
      cause: 'spell mishap',
      damages: [{ itemType: 'sword', amount: 250 }],
    });
    expect(second.payout).toBe(150);
    expect(second.remainingCap).toBe(1750);
  });
});
