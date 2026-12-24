import { describe, expect, it } from 'vitest';
import { processScenario } from './office';

type Input = Record<string, unknown>;
const quote = (...items: Input[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (years: number, ...steps: unknown[]) =>
  processScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const of = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

describe('premium', () => {
  it.each<[string, Input[], number]>([
    ['empty quote: fee only', [], 5],
    ['sword', [{ type: 'sword' }], 115],
    ['amulet', [{ type: 'amulet' }], 71],
    ['staff', [{ type: 'staff' }], 93],
    ['potion', [{ type: 'potion' }], 49],
    ['two runes, rounded up', of('rune', 2), 60],
    ['block of three', of('rune', 3), 71],
    ['four runes: no block', of('rune', 4), 115],
    ['six runes: no blocks', of('rune', 6), 170],
    ['mixed components: no block', [...of('rune', 2), ...of('moonstone', 1)], 88],
    ['one block per type', [...of('rune', 3), ...of('moonstone', 3)], 137],
    ['three main items: no block', of('sword', 3), 335],
    ['cursed', [{ type: 'sword', cursed: true }], 165],
    ['enchantment 4', [{ type: 'sword', enchantment: 4 }], 115],
    ['enchantment 5', [{ type: 'sword', enchantment: 5 }], 145],
    ['cursed and enchanted', [{ type: 'sword', enchantment: 5, cursed: true }], 195],
    ['surcharge only on its item', [{ type: 'sword', cursed: true }, { type: 'potion' }], 209],
    // 60 * 1.1 + 25 * 0.5 = 78.5
    ['cursed rune in block', [{ type: 'rune', cursed: true }, ...of('rune', 2)], 84],
  ])('%s', (_name, items, premium) => {
    expect(run(0, quote(...items))).toEqual([{ premium }]);
  });

  it('grants the loyalty discount from two years on', () => {
    expect(run(1, quote({ type: 'sword' }))).toEqual([{ premium: 115 }]);
    expect(run(2, quote({ type: 'sword' }))).toEqual([{ premium: 95 }]);
  });

  it('grants the follow-up discount on every later quote', () => {
    const sword = quote({ type: 'sword' });
    expect(run(0, sword, sword, sword).map((r) => 'premium' in r && r.premium)).toEqual([115, 100, 100]);
  });

  it('combines all modifiers without compounding', () => {
    const cursed = quote({ type: 'sword', cursed: true, enchantment: 7 });
    expect(run(3, quote(), cursed)).toEqual([{ premium: 5 }, { premium: 160 }]);
  });
});

describe('claim', () => {
  const payout = (item: Input, amount: number) =>
    (run(0, quote(item), claim(0, [item.type as string, amount]))[1] as { payout: number }).payout;

  it.each<[string, Input, number, number]>([
    ['plain item', { type: 'sword' }, 500, 400],
    ['component', { type: 'rune' }, 250, 150],
    ['enchantment 7', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon', { type: 'sword', material: 'dragon' }, 500, 400],
    ['dragon with enchantment 8', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
    ['odd half, rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['below deductible', { type: 'sword' }, 40, 0],
  ])('%s', (_name, item, amount, expected) => {
    expect(payout(item, amount)).toBe(expected);
  });

  it('rounds only the sum, and applies the deductible per damage', () => {
    const staff = { type: 'staff', enchantment: 9 };
    expect(run(0, quote(staff, staff), claim(0, ['staff', 301], ['staff', 301]))[1]).toEqual({
      payout: 101,
      remainingCap: 3099,
    });
  });

  it('does not let a small damage reduce the others', () => {
    const swords = quote({ type: 'sword' }, { type: 'sword' });
    expect(run(0, swords, claim(0, ['sword', 10], ['sword', 300]))[1]).toMatchObject({ payout: 200 });
  });

  it('assigns damages to items of the type in quote order', () => {
    const swords = quote({ type: 'sword', enchantment: 8 }, { type: 'sword' });
    expect(run(0, swords, claim(0, ['sword', 400]))[1]).toMatchObject({ payout: 100 });
    expect(run(0, swords, claim(0, ['sword', 400], ['sword', 1000]))[1]).toMatchObject({ payout: 1000 });
  });

  it('exhausts the cap across claims, per policy', () => {
    const potion = quote({ type: 'potion' });
    const results = run(
      0, potion, potion,
      claim(0, ['potion', 700]), claim(0, ['potion', 700]), claim(0, ['potion', 700]), claim(1, ['potion', 200]),
    );
    expect(results.slice(2)).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 100, remainingCap: 700 },
    ]);
  });

  it('uses full insurance values for blocks in the cap', () => {
    expect(run(0, quote(...of('rune', 3)), claim(0))[1]).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each<[string, unknown[], RegExp]>([
    ['unknown quoted type', [quote({ type: 'broom' })], /unknown item type/],
    ['prototype property as type', [quote({ type: 'constructor' })], /unknown item type/],
    ['unknown damaged type', [sword, claim(0, ['broom', 1])], /unknown item type/],
    ['type not covered', [sword, claim(0, ['staff', 1])], /more damages/],
    ['too many damages', [sword, claim(0, ['sword', 1], ['sword', 1])], /more damages/],
    ['negative amount', [sword, claim(0, ['sword', -1])], /negative/],
    ['fractional amount', [sword, claim(0, ['sword', 1.5])], /integer/],
    ['later policy', [claim(1), sword], /not an earlier quote/],
    ['claim as policy', [sword, claim(0), claim(1)], /not an earlier quote/],
    ['unknown op', [{ op: 'cancel' }], /op must be/],
  ])('rejects %s', (_name, steps, message) => {
    expect(() => run(0, ...steps)).toThrow(message);
  });

  it('rejects malformed documents', () => {
    expect(() => processScenario(null)).toThrow(/scenario must be an object/);
    expect(() => processScenario({ customer: {}, steps: [] })).toThrow(/yearsWithMHPCO/);
    expect(() => processScenario({ customer: { yearsWithMHPCO: 1 } })).toThrow(/steps must be an array/);
  });
});
