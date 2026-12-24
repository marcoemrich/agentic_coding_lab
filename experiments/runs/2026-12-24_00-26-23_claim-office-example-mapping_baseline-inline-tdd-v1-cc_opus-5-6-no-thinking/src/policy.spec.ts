import { describe, expect, it } from 'vitest';
import { Policy } from './policy';

const sword = { type: 'sword' };
const amulet = { type: 'amulet' };
const rune = { type: 'rune' };
const hit = (itemType: string, amount: number) => ({ itemType, amount });

describe('claim payout', () => {
  it.each([
    ['regular sword', { ...sword, material: 'steel', enchantment: 3 }, 500, 400],
    ['rune', rune, 200, 100],
    ['dragon sword, enchantment 8', { ...sword, material: 'dragon', enchantment: 8 }, 1000, 400],
    ['dragon sword, enchantment 9', { ...sword, material: 'dragon', enchantment: 9 }, 1000, 400],
    ['dragon sword, enchantment 5', { ...sword, material: 'dragon', enchantment: 5 }, 800, 700],
    ['steel sword, enchantment 7', { ...sword, material: 'steel', enchantment: 7 }, 1000, 900],
    ['steel sword, enchantment 9', { ...sword, material: 'steel', enchantment: 9 }, 1000, 400],
    ['damage below the deductible', sword, 60, 0],
    ['fractional payout, rounded down', { ...sword, enchantment: 8 }, 901, 350],
  ])('%s', (_name, item, amount, expected) => {
    expect(new Policy([item]).claim([hit(item.type, amount)]).payout).toBe(expected);
  });

  it('applies the deductible per damaged item', () => {
    expect(new Policy([sword, amulet]).claim([hit('sword', 500), hit('amulet', 300)]).payout).toBe(600);
  });

  it('does not offset one damage with another\'s unused deductible', () => {
    expect(new Policy([sword, amulet]).claim([hit('sword', 500), hit('amulet', 50)]).payout).toBe(400);
  });

  it('rounds only the total', () => {
    const enchanted = { ...sword, enchantment: 8 };
    expect(new Policy([enchanted, enchanted]).claim([hit('sword', 901), hit('sword', 901)]).payout).toBe(701);
  });

  it('matches damages of the same type to distinct items', () => {
    const policy = new Policy([{ ...sword, enchantment: 9 }, sword]);
    expect(policy.claim([hit('sword', 1000), hit('sword', 1000)]).payout).toBe(1300);
  });
});

describe('cap', () => {
  it.each([
    ['two swords', [sword, sword], 4000],
    ['sword and amulet', [sword, amulet], 3200],
    ['cursed sword', [{ ...sword, cursed: true }], 2000],
    ['sword and a block of runes', [sword, rune, rune, rune], 3500],
  ])('%s', (_name, items, expected) => {
    expect(new Policy(items).claim([])).toEqual({ payout: 0, remainingCap: expected });
  });

  it('is exhausted by successive claims', () => {
    const policy = new Policy([sword]);
    expect(policy.claim([hit('sword', 1500)])).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim([hit('sword', 1500)])).toEqual({ payout: 600, remainingCap: 0 });
  });
});

describe('rejected claims', () => {
  it.each([
    ['uninsured item', [hit('amulet', 200)], /not covered/i],
    ['unknown type', [hit('broomstick', 200)], /not covered/i],
    ['more damages than insured items', [hit('sword', 200), hit('sword', 200)], /not covered/i],
    ['negative amount', [hit('sword', -200)], /invalid damage amount/i],
  ])('%s', (_name, damages, message) => {
    expect(() => new Policy([sword]).claim(damages)).toThrow(message);
  });
});
