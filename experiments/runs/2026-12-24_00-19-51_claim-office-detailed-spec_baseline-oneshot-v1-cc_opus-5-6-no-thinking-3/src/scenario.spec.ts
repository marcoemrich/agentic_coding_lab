import { describe, expect, it } from 'vitest';
import type { Item } from './catalog';
import { processScenario } from './scenario';

const quote = (...items: Item[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (years: number, ...steps: unknown[]) =>
  processScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const many = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

describe('quote', () => {
  it.each<[string, number, Item[], number]>([
    ['empty quote', 0, [], 5],
    ['sword', 0, [{ type: 'sword' }], 115],
    ['amulet', 0, [{ type: 'amulet' }], 71],
    ['staff', 0, [{ type: 'staff' }], 93],
    ['potion', 0, [{ type: 'potion' }], 49],
    ['two runes, rounded up', 0, many('rune', 2), 60],
    ['block of three', 0, many('rune', 3), 71],
    ['four runes', 0, many('rune', 4), 115],
    ['six runes, no blocks', 0, many('rune', 6), 170],
    ['mixed components, no block', 0, [...many('rune', 2), ...many('moonstone', 1)], 88],
    ['two blocks', 0, [...many('rune', 3), ...many('moonstone', 3)], 137],
    ['three swords are no block', 0, many('sword', 3), 335],
    ['cursed', 0, [{ type: 'sword', cursed: true }], 165],
    ['enchantment 4', 0, [{ type: 'sword', enchantment: 4 }], 115],
    ['enchantment 5', 0, [{ type: 'sword', enchantment: 5 }], 145],
    ['both surcharges, one item only', 0, [{ type: 'sword', enchantment: 5, cursed: true }, { type: 'amulet' }], 261],
    ['cursed rune in a block', 0, [{ type: 'rune', cursed: true }, ...many('rune', 2)], 84],
    ['1 year', 1, [{ type: 'sword' }], 115],
    ['2 years', 2, [{ type: 'sword' }], 95],
  ])('%s', (_name, years, items, premium) => {
    expect(run(years, quote(...items))).toEqual([{ premium }]);
  });

  it('discounts every quote after the first', () => {
    const sword = quote({ type: 'sword' });
    expect(run(5, sword, claim(0), sword, sword)).toEqual([
      { premium: 95 },
      { payout: 0, remainingCap: 2000 },
      { premium: 80 },
      { premium: 80 },
    ]);
  });
});

describe('claim', () => {
  it.each<[string, Item, number, number]>([
    ['plain', { type: 'sword' }, 500, 400],
    ['enchantment 7', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon', { type: 'sword', material: 'dragon' }, 500, 400],
    ['enchanted dragon', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
    ['rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['below the deductible', { type: 'sword' }, 50, 0],
  ])('%s', (_name, item, amount, payout) => {
    expect(run(0, quote(item), claim(0, ['sword', amount]))[1]).toEqual({
      payout,
      remainingCap: 2000 - payout,
    });
  });

  it('applies the deductible per damage and rounds only the total', () => {
    const sword = { type: 'sword', enchantment: 9 };
    expect(run(0, quote(sword, sword), claim(0, ['sword', 301], ['sword', 301]))[1]).toEqual({
      payout: 101,
      remainingCap: 3899,
    });
  });

  it('does not offset a small damage against another one', () => {
    expect(run(0, quote(...many('rune', 2)), claim(0, ['rune', 0], ['rune', 300]))[1]).toEqual({
      payout: 200,
      remainingCap: 800,
    });
  });

  it('matches damages to items of the same type in order', () => {
    const items = [{ type: 'sword', enchantment: 9 }, { type: 'sword' }];
    expect(run(0, quote(...items), claim(0, ['sword', 400]))[1]).toMatchObject({ payout: 100 });
  });

  it('exhausts the cap over several claims, per policy', () => {
    const potion = quote({ type: 'potion' });
    const results = run(0, potion, potion, claim(0, ['potion', 600]), claim(0, ['potion', 600]), claim(0, ['potion', 600]), claim(1, ['potion', 200]));
    expect(results.slice(2)).toEqual([
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 100, remainingCap: 700 },
    ]);
  });

  it('does not reduce the insurance sum for blocks', () => {
    expect(run(0, quote(...many('rune', 3)), claim(0))[1]).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each<[string, unknown[]]>([
    ['unknown item type', [quote({ type: 'broom' })]],
    ['inherited property name as type', [quote({ type: 'constructor' })]],
    ['unknown damage type', [sword, claim(0, ['broom', 1])]],
    ['uncovered damage type', [sword, claim(0, ['amulet', 1])]],
    ['more damages than items', [sword, claim(0, ['sword', 200], ['sword', 200])]],
    ['negative amount', [sword, claim(0, ['sword', -1])]],
    ['missing policy', [sword, claim(7)]],
    ['policy created later', [claim(1), sword]],
    ['policy refers to a claim', [sword, claim(0), claim(1)]],
    ['unknown op', [{ op: 'refund' }]],
    ['missing items', [{ op: 'quote' }]],
  ])('%s', (_name, steps) => {
    expect(() => run(0, ...steps)).toThrow();
  });
});
