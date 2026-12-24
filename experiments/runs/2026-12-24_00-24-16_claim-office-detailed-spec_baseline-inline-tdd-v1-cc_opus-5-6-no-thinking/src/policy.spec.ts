import { describe, expect, it } from 'vitest';
import { Policy } from './policy.js';

const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe('reimbursement of a single damage', () => {
  it.each([
    ['plain item', {}, 400],
    ['enchantment 7', { enchantment: 7 }, 400],
    ['enchantment 8', { enchantment: 8 }, 150],
    ['dragon material', { material: 'dragon' }, 400],
    ['dragon material with enchantment 8', { material: 'dragon', enchantment: 8 }, 150],
  ])('%s', (_label, properties, payout) => {
    const policy = new Policy([{ type: 'sword', ...properties }]);
    expect(policy.claim([damage('sword', 500)])).toEqual({ payout, remainingCap: 2000 - payout });
  });

  it('fully reimburses components', () => {
    expect(new Policy([{ type: 'rune' }]).claim([damage('rune', 200)])).toEqual({ payout: 100, remainingCap: 400 });
  });

  it('rounds the payout down', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 8 }]);
    expect(policy.claim([damage('sword', 501)])).toEqual({ payout: 150, remainingCap: 1850 });
  });
});

describe('claims with several damages', () => {
  it('subtracts the deductible per damage', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'sword' }]);
    expect(policy.claim([damage('sword', 300), damage('sword', 300)]).payout).toBe(400);
  });

  it('rounds only the final payout', () => {
    const sword = { type: 'sword', enchantment: 8 };
    const policy = new Policy([sword, sword]);
    expect(policy.claim([damage('sword', 501), damage('sword', 501)]).payout).toBe(301);
  });

  it('never lets a damage below the deductible reduce the payout', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'amulet' }]);
    expect(policy.claim([damage('sword', 50), damage('amulet', 300)]).payout).toBe(200);
  });

  it('assigns damages of one type to the insured items in quote order', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 8 }, { type: 'sword' }]);
    expect(policy.claim([damage('sword', 1000), damage('sword', 200)]).payout).toBe(500);
  });

  it('pays nothing for an empty damage list', () => {
    expect(new Policy([{ type: 'sword' }]).claim([])).toEqual({ payout: 0, remainingCap: 2000 });
  });
});

describe('policy cap', () => {
  it('is twice the insurance values, unaffected by block price', () => {
    const rune = { type: 'rune' };
    expect(new Policy([rune, rune, rune]).claim([]).remainingCap).toBe(1500);
  });

  it('limits the total of all payouts', () => {
    const policy = new Policy([{ type: 'potion' }]);
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 500, remainingCap: 300 });
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 300, remainingCap: 0 });
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 0, remainingCap: 0 });
  });
});

describe('invalid claims', () => {
  it.each([
    ['unknown type', [damage('broom', 200)]],
    ['type not covered', [damage('amulet', 200)]],
    ['more damages than items', [damage('sword', 200), damage('sword', 200)]],
    ['negative amount', [damage('sword', -1)]],
  ])('rejects %s', (_label, damages) => {
    expect(() => new Policy([{ type: 'sword' }]).claim(damages)).toThrow();
  });
});
