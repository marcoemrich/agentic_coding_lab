import { describe, expect, it } from 'vitest';
import { Policy } from './claim.js';
import { Item } from './types.js';

const plain = (type: string): Item => ({ type, material: 'steel', enchantment: 0, cursed: false });

function swordPolicy(): Policy {
  return new Policy([plain('sword')], 1000); // cap = 2000
}

describe('deductible', () => {
  it('subtracts 100 G per damage event', () => {
    const policy = swordPolicy();
    const r = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] });
    expect(r.payout).toBe(200);
    expect(r.remainingCap).toBe(1800);
  });

  it('pays nothing when damage is below the deductible', () => {
    const policy = swordPolicy();
    const r = policy.processClaim({ cause: 'scratch', damages: [{ itemType: 'sword', amount: 80 }] });
    expect(r.payout).toBe(0);
    expect(r.remainingCap).toBe(2000);
  });

  it('pays nothing when damage equals the deductible', () => {
    const policy = swordPolicy();
    const r = policy.processClaim({ cause: 'scratch', damages: [{ itemType: 'sword', amount: 100 }] });
    expect(r.payout).toBe(0);
  });

  it('applies the deductible once per event, not per damage line', () => {
    const policy = swordPolicy();
    const r = policy.processClaim({
      cause: 'explosion',
      damages: [
        { itemType: 'sword', amount: 200 },
        { itemType: 'sword', amount: 150 },
      ],
    });
    expect(r.payout).toBe(250);
  });
});

describe('payout cap', () => {
  it('caps the total payout at twice the insurance sum', () => {
    const policy = swordPolicy();
    const r = policy.processClaim({ cause: 'doom', damages: [{ itemType: 'sword', amount: 5000 }] });
    expect(r.payout).toBe(2000);
    expect(r.remainingCap).toBe(0);
  });

  it('tracks the remaining cap across claims', () => {
    const policy = swordPolicy();
    const first = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'sword', amount: 900 }] });
    expect(first.payout).toBe(800);
    expect(first.remainingCap).toBe(1200);
    const second = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'sword', amount: 900 }] });
    expect(second.payout).toBe(800);
    expect(second.remainingCap).toBe(400);
    const third = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'sword', amount: 900 }] });
    expect(third.payout).toBe(400);
    expect(third.remainingCap).toBe(0);
    const fourth = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'sword', amount: 900 }] });
    expect(fourth.payout).toBe(0);
    expect(fourth.remainingCap).toBe(0);
  });
});

describe('special reimbursement rules', () => {
  it('reimburses enchantment >= 8 damage at 50 %', () => {
    const policy = new Policy([{ ...plain('staff'), enchantment: 8 }], 800);
    const r = policy.processClaim({ cause: 'backfire', damages: [{ itemType: 'staff', amount: 600 }] });
    // 50 % of 600 = 300; minus 100 deductible = 200
    expect(r.payout).toBe(200);
    expect(r.remainingCap).toBe(1400);
  });

  it('fully reimburses dragon material damage', () => {
    const policy = new Policy([{ ...plain('sword'), material: 'dragon', enchantment: 9 }], 1000);
    const r = policy.processClaim({ cause: 'claws', damages: [{ itemType: 'sword', amount: 500 }] });
    // dragon overrides the high-enchantment reduction: 500 - 100 = 400
    expect(r.payout).toBe(400);
  });

  it('reimburses ordinary items in full', () => {
    const policy = new Policy([{ ...plain('amulet'), enchantment: 7 }], 600);
    const r = policy.processClaim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] });
    expect(r.payout).toBe(100);
  });

  it('rounds halved odd amounts down in the office favor', () => {
    const policy = new Policy([{ ...plain('staff'), enchantment: 9 }], 800);
    const r = policy.processClaim({ cause: 'zap', damages: [{ itemType: 'staff', amount: 251 }] });
    // 50 % of 251 = 125.5 -> 125; minus 100 = 25
    expect(r.payout).toBe(25);
  });

  it('mixes reduced and full reimbursements within one event', () => {
    const policy = new Policy(
      [{ ...plain('staff'), enchantment: 8 }, plain('amulet')],
      1400,
    );
    const r = policy.processClaim({
      cause: 'catastrophe',
      damages: [
        { itemType: 'staff', amount: 400 }, // -> 200
        { itemType: 'amulet', amount: 300 }, // -> 300
      ],
    });
    // total 500 - 100 = 400
    expect(r.payout).toBe(400);
    expect(r.remainingCap).toBe(2400);
  });
});
