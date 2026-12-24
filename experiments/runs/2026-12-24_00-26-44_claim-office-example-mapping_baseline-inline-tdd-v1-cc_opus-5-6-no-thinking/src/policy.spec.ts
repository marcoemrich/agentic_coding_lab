import { describe, expect, it } from 'vitest';
import { Policy } from './policy.js';

const sword = { type: 'sword', material: 'steel', enchantment: 3 };
const amulet = { type: 'amulet' };
const rune = { type: 'rune' };
const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe('policy cap', () => {
  it.each([
    ['sword', [sword], 2000],
    ['cursed sword', [{ ...sword, cursed: true }], 2000],
    ['two swords', [sword, sword], 4000],
    ['sword and amulet', [sword, amulet], 3200],
    ['sword and block of runes', [sword, rune, rune, rune], 3500],
  ])('is twice the insurance sum for %s', (_name, items, cap) => {
    expect(new Policy(items).remainingCap).toBe(cap);
  });
});

describe('claim payout', () => {
  it.each([
    ['steel', 3, 500, 400],
    ['steel', 7, 1000, 900],
    ['steel', 8, 1000, 400],
    ['steel', 9, 1000, 400],
    ['dragon', 5, 800, 700],
    ['dragon', 8, 1000, 400],
    ['dragon', 9, 1000, 400],
  ])('%s sword, enchantment %i, damage %i pays %i', (material, enchantment, amount, payout) => {
    const policy = new Policy([{ type: 'sword', material, enchantment }]);
    expect(policy.claim([damage('sword', amount)])).toEqual({ payout, remainingCap: 2000 - payout });
  });

  it('reimburses a rune minus the deductible', () => {
    expect(new Policy([rune]).claim([damage('rune', 200)]).payout).toBe(100);
  });

  it('applies the deductible once per damaged item', () => {
    const policy = new Policy([sword, amulet]);
    expect(policy.claim([damage('sword', 500), damage('amulet', 300)]).payout).toBe(600);
  });

  it('treats two damaged swords as separate damages', () => {
    const policy = new Policy([sword, sword]);
    expect(policy.claim([damage('sword', 500), damage('sword', 500)]).payout).toBe(800);
  });

  it('matches damages of one type to the insured items in policy order', () => {
    const policy = new Policy([{ ...sword, enchantment: 9 }, sword]);
    expect(policy.claim([damage('sword', 1000), damage('sword', 500)]).payout).toBe(800);
  });

  it('never lets a damage below the deductible reduce the payout', () => {
    const policy = new Policy([sword, amulet]);
    expect(policy.claim([damage('sword', 50), damage('amulet', 300)]).payout).toBe(200);
  });

  it('exhausts the cap over successive claims', () => {
    const policy = new Policy([sword]);
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 600, remainingCap: 0 });
    expect(policy.claim([damage('sword', 1500)])).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('rounds the payout down', () => {
    const policy = new Policy([{ ...sword, enchantment: 8 }]);
    expect(policy.claim([damage('sword', 901)])).toEqual({ payout: 350, remainingCap: 1650 });
  });

  it('rounds only the total, not each damage', () => {
    const enchanted = { ...sword, enchantment: 8 };
    const policy = new Policy([enchanted, enchanted]);
    expect(policy.claim([damage('sword', 901), damage('sword', 901)]).payout).toBe(701);
  });
});

describe('rejected claims', () => {
  it.each([
    ['an uninsured item', [damage('amulet', 200)]],
    ['an unknown item', [damage('broomstick', 200)]],
    ['more damages than insured items', [damage('sword', 200), damage('sword', 200)]],
  ])('rejects %s', (_name, damages) => {
    expect(() => new Policy([sword]).claim(damages)).toThrow(/not covered/);
  });

  it('rejects a negative amount', () => {
    expect(() => new Policy([sword]).claim([damage('sword', -200)])).toThrow(/negative/);
  });
});
