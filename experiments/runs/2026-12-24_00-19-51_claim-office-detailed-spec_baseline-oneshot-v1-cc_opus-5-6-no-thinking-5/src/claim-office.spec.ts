import { describe, expect, it } from 'vitest';
import type { Item } from './catalog.js';
import { processScenario } from './claim-office.js';

const quote = (...items: Item[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (steps: unknown[], yearsWithMHPCO = 0) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;
const premium = (items: Item[], years = 0) => run([quote(...items)], years)[0];
const repeat = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

describe('quote', () => {
  it.each<[string, Item[], number, number]>([
    ['empty quote', [], 0, 5],
    ['sword', [{ type: 'sword' }], 0, 115],
    ['amulet', [{ type: 'amulet' }], 0, 71],
    ['staff', [{ type: 'staff' }], 0, 93],
    ['potion', [{ type: 'potion' }], 0, 49],
    ['two runes, rounded up', repeat('rune', 2), 0, 60],
    ['block of three', repeat('rune', 3), 0, 71],
    ['four runes', repeat('rune', 4), 0, 115],
    ['six runes', repeat('rune', 6), 0, 170],
    ['mixed components', [...repeat('rune', 2), { type: 'moonstone' }], 0, 88],
    ['two blocks', [...repeat('rune', 3), ...repeat('moonstone', 3)], 0, 137],
    ['three swords form no block', repeat('sword', 3), 0, 335],
    ['cursed', [{ type: 'sword', cursed: true }], 0, 165],
    ['enchantment 4', [{ type: 'sword', enchantment: 4 }], 0, 115],
    ['enchantment 5', [{ type: 'sword', enchantment: 5 }], 0, 145],
    ['cursed and enchanted', [{ type: 'sword', enchantment: 5, cursed: true }], 0, 195],
    ['surcharge on affected item only', [{ type: 'sword' }, { type: 'potion', cursed: true }], 0, 179],
    ['cursed rune in block', [{ type: 'rune', cursed: true }, ...repeat('rune', 2)], 0, 84],
    ['one year', [{ type: 'sword' }], 1, 115],
    ['loyal from two years', [{ type: 'sword' }], 2, 95],
  ])('%s', (_name, items, years, expected) => {
    expect(premium(items, years)).toEqual({ premium: expected });
  });

  it('discounts every quote after the first', () => {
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
  const payout = (items: Item[], ...damages: [string, number][]) =>
    run([quote(...items), claim(0, ...damages)])[1];

  it.each<[string, Item, number, number]>([
    ['deductible', { type: 'sword' }, 500, 400],
    ['enchantment 7', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon', { type: 'sword', material: 'dragon' }, 500, 400],
    ['dragon with enchantment 8', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
    ['rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['below deductible', { type: 'sword' }, 40, 0],
  ])('%s', (_name, item, amount, expected) => {
    expect(payout([item], ['sword', amount])).toEqual({ payout: expected, remainingCap: 2000 - expected });
  });

  it('applies the deductible per damage and never offsets other damages', () => {
    expect(payout(repeat('sword', 2), ['sword', 500], ['sword', 50])).toMatchObject({ payout: 400 });
  });

  it('rounds only the total', () => {
    const items = [{ type: 'sword', enchantment: 8 }, { type: 'staff', enchantment: 8 }];
    expect(payout(items, ['sword', 501], ['staff', 501])).toMatchObject({ payout: 301 });
  });

  it('matches damages to items of the same type in quoted order', () => {
    const items = [{ type: 'sword', enchantment: 8 }, { type: 'sword' }];
    expect(payout(items, ['sword', 500])).toMatchObject({ payout: 150 });
    expect(payout(items, ['sword', 500], ['sword', 1000])).toMatchObject({ payout: 1050 });
  });

  it('draws claims from a separate lifetime cap per policy', () => {
    const potion = quote({ type: 'potion' });
    expect(run([potion, potion, claim(0, ['potion', 600]), claim(0, ['potion', 600]), claim(1, ['potion', 200])]).slice(2))
      .toEqual([
        { payout: 500, remainingCap: 300 },
        { payout: 300, remainingCap: 0 },
        { payout: 100, remainingCap: 700 },
      ]);
  });

  it('counts the full value of block components', () => {
    expect(payout(repeat('rune', 3))).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each<[string, unknown[]]>([
    ['unknown item type', [quote({ type: 'broom' })]],
    ['inherited property name as type', [quote({ type: 'constructor' })]],
    ['unknown damage type', [sword, claim(0, ['broom', 200])]],
    ['uncovered damage type', [sword, claim(0, ['amulet', 200])]],
    ['more damages than items', [sword, claim(0, ['sword', 200], ['sword', 200])]],
    ['negative amount', [sword, claim(0, ['sword', -1])]],
    ['unknown policy', [sword, claim(7)]],
    ['policy index of a claim', [sword, claim(0), claim(1)]],
    ['policy from a later quote', [claim(1), sword]],
    ['unknown operation', [{ op: 'refund' }]],
  ])('rejects %s', (_name, steps) => {
    expect(() => run(steps)).toThrow();
  });
});
