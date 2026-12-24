import { describe, expect, it } from 'vitest';
import { Policy } from './policy.js';

const damage = (itemType: string, amount: number) => ({ itemType, amount });
const sword = { type: 'sword', material: 'steel', enchantment: 3 };

describe('cap', () => {
  it.each([
    ['two swords', [sword, sword], 4000],
    ['sword and amulet', [sword, { type: 'amulet' }], 3200],
    ['cursed sword', [{ ...sword, cursed: true }], 2000],
    ['sword and a block of runes', [sword, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 3500],
  ])('is twice the insurance sum: %s', (_name, items, expected) => {
    expect(new Policy(items).remainingCap).toBe(expected);
  });

  it('is exhausted by successive claims', () => {
    const policy = new Policy([sword]);
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 600, remainingCap: 0 });
  });
});

describe('payout', () => {
  it.each([
    ['steel', 3, 500, 400],
    ['steel', 7, 1000, 900],
    ['steel', 9, 1000, 400],
    ['dragon', 5, 800, 700],
    ['dragon', 8, 1000, 400],
    ['dragon', 9, 1000, 400],
  ])('%s sword, enchantment %i, damage %i G pays %i G', (material, enchantment, amount, expected) => {
    expect(new Policy([{ type: 'sword', material, enchantment }]).claim([damage('sword', amount)]).payout).toBe(expected);
  });

  it('reimburses a rune minus the deductible', () => {
    expect(new Policy([{ type: 'rune' }]).claim([damage('rune', 200)]).payout).toBe(100);
  });

  it('applies the deductible per damaged item', () => {
    const policy = new Policy([sword, { type: 'amulet' }]);
    expect(policy.claim([damage('sword', 500), damage('amulet', 300)]).payout).toBe(600);
  });

  it('never lets a small damage reduce the payout for another item', () => {
    const policy = new Policy([sword, { type: 'amulet' }]);
    expect(policy.claim([damage('sword', 500), damage('amulet', 30)]).payout).toBe(400);
  });

  it('matches damages of the same type to the insured items in order', () => {
    const policy = new Policy([{ ...sword, enchantment: 9 }, sword]);
    expect(policy.claim([damage('sword', 1000), damage('sword', 500)]).payout).toBe(800);
  });

  it('rounds down', () => {
    expect(new Policy([{ ...sword, enchantment: 8 }]).claim([damage('sword', 901)]).payout).toBe(350);
  });

  it('rounds only the total', () => {
    const enchanted = { ...sword, enchantment: 8 };
    expect(new Policy([enchanted, enchanted]).claim([damage('sword', 901), damage('sword', 901)]).payout).toBe(701);
  });
});

describe('rejected claims', () => {
  it.each([
    ['item not insured', [damage('amulet', 200)]],
    ['unknown item type', [damage('broomstick', 200)]],
    ['more damages than insured items', [damage('sword', 200), damage('sword', 200)]],
  ])('%s', (_name, damages) => {
    expect(() => new Policy([sword]).claim(damages)).toThrow(/not covered/);
  });

  it('negative amount', () => {
    expect(() => new Policy([sword]).claim([damage('sword', -200)])).toThrow(/negative/);
  });
});
