import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario.js';
import type { ClaimStep, Damage, Item, QuoteStep } from './types.js';

const quote = (...items: Item[]): QuoteStep => ({ op: 'quote', items });
const claim = (policy: number, ...damages: Damage[]): ClaimStep => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages },
});
const hit = (itemType: string, amount: number): Damage => ({ itemType, amount });
const many = (count: number, type: string): Item[] => Array.from({ length: count }, () => ({ type }));
const run = (steps: (QuoteStep | ClaimStep)[], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps });

describe('quote', () => {
  it.each<[string, Item[], number, number]>([
    ['nothing but the fee', [], 0, 5],
    ['sword', many(1, 'sword'), 0, 115],
    ['amulet', many(1, 'amulet'), 0, 71],
    ['staff', many(1, 'staff'), 0, 93],
    ['potion', many(1, 'potion'), 0, 49],
    ['single rune, rounded up from 32.5', many(1, 'rune'), 0, 33],
    ['two runes', many(2, 'rune'), 0, 60],
    ['a block of three', many(3, 'rune'), 0, 71],
    ['four runes without block', many(4, 'rune'), 0, 115],
    ['six runes without block', many(6, 'rune'), 0, 170],
    ['mixed components, never alike', [...many(2, 'rune'), ...many(1, 'moonstone')], 0, 88],
    ['one block of each type', [...many(3, 'rune'), ...many(3, 'moonstone')], 0, 137],
    ['three swords, no block', many(3, 'sword'), 0, 335],
    ['cursed', [{ type: 'sword', cursed: true }], 0, 165],
    ['enchantment 4', [{ type: 'sword', enchantment: 4 }], 0, 115],
    ['enchantment 5', [{ type: 'sword', enchantment: 5 }], 0, 145],
    ['cursed and enchanted beside a plain item',
      [{ type: 'sword', cursed: true, enchantment: 5 }, { type: 'amulet' }], 0, 261],
    ['cursed rune in a block', [{ type: 'rune', cursed: true }, ...many(2, 'rune')], 0, 84],
    ['one year, no loyalty', many(1, 'sword'), 1, 115],
    ['two years, loyalty', many(1, 'sword'), 2, 95],
  ])('%s', (_name, items, years, premium) => {
    expect(run([quote(...items)], years)).toEqual([{ premium }]);
  });

  it('discounts every quote after the first, additively', () => {
    const sword = quote({ type: 'sword' });
    expect(run([sword, claim(0), sword, sword], 5)).toEqual([
      { premium: 95 },
      { payout: 0, remainingCap: 2000 },
      { premium: 80 },
      { premium: 80 },
    ]);
  });
});

describe('claim', () => {
  it.each<[string, Item, number, number]>([
    ['plain item', { type: 'sword' }, 500, 400],
    ['component', { type: 'rune' }, 200, 100],
    ['enchantment 7', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon', { type: 'sword', material: 'dragon' }, 500, 400],
    ['enchanted dragon', { type: 'sword', material: 'dragon', enchantment: 9 }, 500, 150],
    ['rounding down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['damage below the deductible', { type: 'sword' }, 40, 0],
  ])('%s', (_name, item, amount, payout) => {
    expect(run([quote(item), claim(0, hit(item.type, amount))])[1]).toMatchObject({ payout });
  });

  it('applies the deductible per damage, never below zero', () => {
    const steps = [quote(...many(2, 'sword')), claim(0, hit('sword', 300), hit('sword', 50))];
    expect(run(steps)[1]).toEqual({ payout: 200, remainingCap: 3800 });
  });

  it('rounds only the sum', () => {
    const item = { type: 'sword', enchantment: 8 };
    expect(run([quote(item, item), claim(0, hit('sword', 301), hit('sword', 301))])[1])
      .toMatchObject({ payout: 101 });
  });

  it('matches damages to items of the same type in quote order', () => {
    const steps = [
      quote({ type: 'sword', enchantment: 8 }, { type: 'sword' }),
      claim(0, hit('sword', 400), hit('sword', 1000)),
    ];
    expect(run(steps)[1]).toMatchObject({ payout: 1000 });
  });

  it('exhausts the cap per policy', () => {
    const rune = quote({ type: 'rune' });
    const big = hit('rune', 400);
    expect(run([rune, rune, claim(0, big), claim(0, big), claim(0, big), claim(1, big)]).slice(2))
      .toEqual([
        { payout: 300, remainingCap: 200 },
        { payout: 200, remainingCap: 0 },
        { payout: 0, remainingCap: 0 },
        { payout: 300, remainingCap: 200 },
      ]);
  });

  it('does not let block prices affect the cap', () => {
    expect(run([quote(...many(3, 'rune')), claim(0)])[1]).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each<[string, (QuoteStep | ClaimStep)[]]>([
    ['unknown quoted type', [quote({ type: 'broom' })]],
    ['unknown damaged type', [sword, claim(0, hit('broom', 200))]],
    ['type not covered', [sword, claim(0, hit('amulet', 200))]],
    ['too many damages', [sword, claim(0, hit('sword', 200), hit('sword', 200))]],
    ['negative amount', [sword, claim(0, hit('sword', -1))]],
    ['policy that is a claim', [sword, claim(0), claim(1)]],
    ['policy quoted later', [claim(1), sword]],
  ])('%s', (_name, steps) => {
    expect(() => run(steps)).toThrow();
  });
});
