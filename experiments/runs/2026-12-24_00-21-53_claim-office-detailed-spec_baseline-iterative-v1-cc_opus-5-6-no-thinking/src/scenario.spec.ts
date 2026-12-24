import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario';

type RawItem = Record<string, unknown>;
const quote = (...items: RawItem[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (years: number, ...steps: unknown[]) =>
  runScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const premium = (years: number, ...items: RawItem[]) => run(years, quote(...items))[0];
const of = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

describe('premium', () => {
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 27.5 + 5, rounded up
    ['moonstone', 33],
  ])('charges base premium, first insurance surcharge and fee for a %s', (type, expected) => {
    expect(premium(0, { type })).toEqual({ premium: expected });
  });

  it('charges only the fee for an empty quote', () => {
    expect(premium(5)).toEqual({ premium: 5 });
  });

  it.each([
    ['two runes', of('rune', 2), 60],
    ['a block of three', of('rune', 3), 71],
    ['four runes', of('rune', 4), 115],
    ['six runes', of('rune', 6), 170],
    ['mixed components', [...of('rune', 2), ...of('moonstone', 1)], 88],
    ['a block of each', [...of('rune', 3), ...of('moonstone', 3)], 137],
    ['three swords (no block)', of('sword', 3), 335],
  ])('prices %s', (_name, items, expected) => {
    expect(premium(0, ...items)).toEqual({ premium: expected });
  });

  it.each([
    ['cursed', { cursed: true }, 165],
    ['not cursed', { cursed: false }, 115],
    ['enchantment 4', { enchantment: 4 }, 115],
    ['enchantment 5', { enchantment: 5 }, 145],
    ['cursed and enchanted', { cursed: true, enchantment: 5 }, 195],
  ])('applies item surcharges: %s', (_name, props, expected) => {
    expect(premium(0, { type: 'sword', ...props })).toEqual({ premium: expected });
  });

  it('applies item surcharges to the affected item only', () => {
    expect(premium(0, { type: 'sword' }, { type: 'potion', cursed: true })).toEqual({ premium: 179 });
  });

  it("bases a block component's surcharge on its individual base premium", () => {
    // 60 + 6 + 12.5 + 5 = 83.5
    expect(premium(0, { type: 'rune', cursed: true }, ...of('rune', 2))).toEqual({ premium: 84 });
  });

  it('grants the loyalty discount from two years on', () => {
    expect(premium(1, { type: 'sword' })).toEqual({ premium: 115 });
    expect(premium(2, { type: 'sword' })).toEqual({ premium: 95 });
  });

  it('grants the follow-up discount on every later quote', () => {
    const sword = quote({ type: 'sword' });
    expect(run(0, sword, claim(0), sword, sword).filter((r) => 'premium' in r)).toEqual([
      { premium: 115 },
      { premium: 100 },
      { premium: 100 },
    ]);
  });

  it('adds up all modifiers without compounding', () => {
    // 100 + 50 + 30 + 10 - 20 - 15 + 5
    const [, second] = run(2, quote(), quote({ type: 'sword', cursed: true, enchantment: 5 }));
    expect(second).toEqual({ premium: 160 });
  });
});

describe('claim', () => {
  const claimOn = (item: RawItem, amount: number) =>
    run(0, quote(item), claim(0, [item.type as string, amount]))[1];

  it.each([
    ['plain', {}, 500, 400],
    ['enchantment 7', { enchantment: 7 }, 500, 400],
    ['enchantment 8', { enchantment: 8 }, 500, 150],
    ['dragon', { material: 'dragon' }, 500, 400],
    ['dragon with enchantment 8', { material: 'dragon', enchantment: 8 }, 500, 150],
    ['rounded down', { enchantment: 8 }, 501, 150],
    ['below the deductible', {}, 99, 0],
  ])('reimburses: %s', (_name, props, amount, payout) => {
    expect(claimOn({ type: 'sword', ...props }, amount)).toEqual({
      payout,
      remainingCap: 2000 - payout,
    });
  });

  it('subtracts the deductible per damage and never offsets damages', () => {
    const items = [...of('sword', 2), { type: 'rune' }];
    expect(run(0, quote(...items), claim(0, ['sword', 300], ['sword', 200], ['rune', 10]))[1]).toEqual(
      { payout: 300, remainingCap: 4200 },
    );
  });

  it('rounds only the total payout', () => {
    const item = { type: 'sword', enchantment: 9 };
    // 150.5 + 150.5
    expect(run(0, quote(item, item), claim(0, ['sword', 501], ['sword', 501]))[1]).toEqual({
      payout: 301,
      remainingCap: 3699,
    });
  });

  it('attributes damages to items of the same type in quote order', () => {
    const steps = [quote({ type: 'sword', enchantment: 9 }, { type: 'sword' })];
    expect(run(0, ...steps, claim(0, ['sword', 500]))[1]).toMatchObject({ payout: 150 });
    expect(run(0, ...steps, claim(0, ['sword', 500], ['sword', 500]))[1]).toMatchObject({
      payout: 550,
    });
  });

  it('exhausts the cap across claims, separately per policy', () => {
    const potion = quote({ type: 'potion' });
    const hit = (policy: number) => claim(policy, ['potion', 600]);
    expect(run(0, potion, hit(0), hit(0), potion, hit(0), hit(3))).toEqual([
      { premium: 49 },
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
      { premium: 43 },
      { payout: 0, remainingCap: 0 },
      { payout: 500, remainingCap: 300 },
    ]);
  });

  it('counts full insurance values of block components towards the cap', () => {
    expect(run(0, quote(...of('rune', 3)), claim(0))[1]).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each([
    ['unknown item type', [quote({ type: 'broom' })]],
    ['inherited property name as type', [quote({ type: 'constructor' })]],
    ['unknown damage type', [sword, claim(0, ['broom', 200])]],
    ['uncovered damage type', [sword, claim(0, ['amulet', 200])]],
    ['too many damages of a type', [sword, claim(0, ['sword', 200], ['sword', 200])]],
    ['negative amount', [sword, claim(0, ['sword', -1])]],
    ['missing policy', [sword, claim(7, ['sword', 200])]],
    ['policy that is a claim step', [sword, claim(0), claim(1)]],
    ['policy quoted later', [claim(1), sword]],
    ['unknown op', [{ op: 'refund' }]],
  ])('rejects %s', (_name, steps) => {
    expect(() => run(0, ...steps)).toThrow(expect.objectContaining({ name: 'InvalidInputError' }));
  });
});
