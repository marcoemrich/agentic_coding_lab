import { describe, expect, it } from 'vitest';
import { Policy } from './policy';

const sword = { type: 'sword', material: 'steel', enchantment: 3 };
const amulet = { type: 'amulet' };
const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe('claim payout', () => {
  it.each([
    ['steel', 3, 500, 400],
    ['steel', 7, 1000, 900],
    ['steel', 9, 1000, 400],
    ['dragon', 5, 800, 700],
    ['dragon', 8, 1000, 400],
    ['dragon', 9, 1000, 400],
    ['steel', 9, 901, 350],
  ])('for a %s sword, enchantment %i, damage %i is %i G', (material, enchantment, amount, expected) => {
    const policy = new Policy([{ type: 'sword', material, enchantment }]);
    expect(policy.claim([damage('sword', amount)]).payout).toBe(expected);
  });

  it('reimburses a rune minus the deductible', () => {
    expect(new Policy([{ type: 'rune' }]).claim([damage('rune', 200)]).payout).toBe(100);
  });

  it('applies the deductible once per damaged item', () => {
    const policy = new Policy([sword, amulet]);
    expect(policy.claim([damage('sword', 500), damage('amulet', 300)]).payout).toBe(600);
  });

  it('never lets a damage below the deductible reduce the payout', () => {
    const policy = new Policy([sword, amulet]);
    expect(policy.claim([damage('sword', 500), damage('amulet', 30)]).payout).toBe(400);
  });

  it('rounds only the total payout, not each damage', () => {
    const enchanted = { type: 'sword', enchantment: 9 };
    const policy = new Policy([enchanted, enchanted]);
    expect(policy.claim([damage('sword', 901), damage('sword', 901)]).payout).toBe(701);
  });

  it('matches damages of the same type to the insured items in order', () => {
    const policy = new Policy([sword, { type: 'sword', enchantment: 9 }]);
    expect(policy.claim([damage('sword', 1000), damage('sword', 600)]).payout).toBe(900 + 200);
  });
});

describe('cap', () => {
  it.each([
    ['sword', [sword], 2000],
    ['sword and amulet', [sword, amulet], 3200],
    ['cursed sword', [{ ...sword, cursed: true }], 2000],
    ['two swords', [sword, sword], 4000],
    ['sword and rune block', [sword, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 3500],
  ])('of %s is twice the insurance sum', (_name, items, expected) => {
    expect(new Policy(items).claim([]).remainingCap).toBe(expected);
  });

  it('is exhausted by successive claims', () => {
    const policy = new Policy([sword]);
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 600, remainingCap: 0 });
  });
});

describe('rejected claims', () => {
  it.each([
    ['an uninsured item', [damage('amulet', 200)]],
    ['an unknown item', [damage('broomstick', 200)]],
    ['more damages than insured items', [damage('sword', 200), damage('sword', 200)]],
    ['a negative amount', [damage('sword', -200)]],
  ])('reject %s and leave the cap untouched', (_name, damages) => {
    const policy = new Policy([sword]);
    expect(() => policy.claim(damages)).toThrow();
    expect(policy.claim([]).remainingCap).toBe(2000);
  });
});
