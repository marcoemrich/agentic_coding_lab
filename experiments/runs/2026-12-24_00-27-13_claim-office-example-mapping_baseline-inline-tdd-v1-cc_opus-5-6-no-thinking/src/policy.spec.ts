import { describe, expect, it } from 'vitest';
import { Policy } from './policy';
import type { Item } from './types';

const claim = (items: Item[], ...damages: [string, number][]) =>
  new Policy(items).claim(damages.map(([itemType, amount]) => ({ itemType, amount })));
const sword = (enchantment: number, material = 'steel'): Item => ({ type: 'sword', enchantment, material });

describe('Policy payout', () => {
  it.each([
    ['regular sword', sword(3), 500, 400],
    ['rune', { type: 'rune' }, 200, 100],
    ['steel sword, enchantment 7', sword(7), 1000, 900],
    ['steel sword, enchantment 9', sword(9), 1000, 400],
    ['dragon sword, enchantment 8', sword(8, 'dragon'), 1000, 400],
    ['dragon sword, enchantment 9', sword(9, 'dragon'), 1000, 400],
    ['dragon sword, enchantment 5', sword(5, 'dragon'), 800, 700],
    ['damage below the deductible', sword(3), 50, 0],
    ['fractional payout, rounded down', sword(9), 901, 350],
  ])('%s', (_name, item, amount, expected) => {
    expect(claim([item], [item.type, amount]).payout).toBe(expected);
  });

  it('applies the deductible once per damaged item', () => {
    expect(claim([sword(1), { type: 'amulet' }], ['sword', 500], ['amulet', 300]).payout).toBe(600);
  });

  it('matches several damages of one type to distinct insured items', () => {
    expect(claim([sword(9), sword(1)], ['sword', 1000], ['sword', 1000]).payout).toBe(400 + 900);
  });

  it('rounds only the total payout', () => {
    expect(claim([sword(9), sword(9)], ['sword', 901], ['sword', 901]).payout).toBe(701);
  });
});

describe('Policy cap', () => {
  it.each([
    ['two swords', [sword(1), sword(1)], 4000],
    ['sword and amulet', [sword(1), { type: 'amulet' }], 3200],
    ['cursed sword', [{ type: 'sword', cursed: true }], 2000],
    ['sword and rune block', [sword(1), { type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 3500],
  ])('%s', (_name, items, expected) => {
    expect(claim(items)).toEqual({ payout: 0, remainingCap: expected });
  });

  it('is exhausted by successive claims', () => {
    const policy = new Policy([sword(1)]);
    const damages = [{ itemType: 'sword', amount: 1500 }];
    expect(policy.claim(damages)).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim(damages)).toEqual({ payout: 600, remainingCap: 0 });
  });
});

describe('Policy rejections', () => {
  it.each(['amulet', 'broomstick'])('rejects damage to an uninsured %s', (type) => {
    expect(() => claim([sword(1)], [type, 200])).toThrow(`Damaged item not covered by policy: ${type}`);
  });

  it('rejects more damages of a type than insured', () => {
    expect(() => claim([sword(1)], ['sword', 200], ['sword', 200])).toThrow('not covered');
  });

  it('rejects negative amounts', () => {
    expect(() => claim([sword(1)], ['sword', -200])).toThrow('Invalid damage amount: -200');
  });
});
