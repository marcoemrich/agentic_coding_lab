import { describe, expect, it } from 'vitest';
import { runScenario } from './claim-office';

const run = (steps: unknown[], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps }).results;
const quote = (...items: object[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: {
    cause: 'fire',
    damages: damages.map(([itemType, amount]) => ({ itemType, amount })),
  },
});
const many = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));
const premium = (items: object[], years = 0) => run([quote(...items)], years)[0];
const claimOn = (item: object, amount: number) =>
  run([quote(item), claim(0, [(item as { type: string }).type, amount])])[1];

describe('quote', () => {
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 27.5 rounded up + 5
    ['moonstone', 33],
  ])('charges a single %s %i G', (type, expected) => {
    expect(premium([{ type }])).toEqual({ premium: expected });
  });

  it('charges only the fee for an empty quote', () => {
    expect(premium([])).toEqual({ premium: 5 });
  });

  it.each([
    ['2 runes', many('rune', 2), 60],
    ['3 runes (block)', many('rune', 3), 71],
    ['4 runes', many('rune', 4), 115],
    ['6 runes', many('rune', 6), 170],
    ['mixed components', [...many('rune', 2), ...many('moonstone', 1)], 88],
    ['one block of each', [...many('rune', 3), ...many('moonstone', 3)], 137],
    ['3 swords (no block)', many('sword', 3), 335],
  ])('prices %s', (_name, items, expected) => {
    expect(premium(items)).toEqual({ premium: expected });
  });

  it.each([
    [{ cursed: true }, 165],
    [{ cursed: false }, 115],
    [{ enchantment: 4 }, 115],
    [{ enchantment: 5 }, 145],
    [{ enchantment: 5, cursed: true }, 195],
  ])('applies item surcharges for %j', (props, expected) => {
    expect(premium([{ type: 'sword', ...props }])).toEqual({ premium: expected });
  });

  it('applies item surcharges to the affected item only', () => {
    expect(premium([{ type: 'sword' }, { type: 'potion', cursed: true }])).toEqual({
      premium: 179, // 140 + 14 + 20 + 5
    });
  });

  it('bases a surcharge inside a block on the individual base premium', () => {
    expect(premium([...many('rune', 2), { type: 'rune', cursed: true }])).toEqual({
      premium: 84, // 60 + 6 + 12.5 + 5 = 83.5
    });
  });

  it('grants the loyalty discount from 2 years on', () => {
    expect(premium(many('sword', 1), 1)).toEqual({ premium: 115 });
    expect(premium(many('sword', 1), 2)).toEqual({ premium: 95 });
  });

  it('grants the follow-up discount to every later quote', () => {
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
  it.each([
    [{ type: 'sword' }, 400],
    [{ type: 'rune' }, 400],
    [{ type: 'sword', enchantment: 7 }, 400],
    [{ type: 'sword', enchantment: 8 }, 150],
    [{ type: 'sword', material: 'dragon' }, 400],
    [{ type: 'sword', material: 'dragon', enchantment: 8 }, 150],
  ])('reimburses 500 G damage to %j', (item, payout) => {
    expect(claimOn(item, 500)).toMatchObject({ payout });
  });

  it('never lets the deductible make a reimbursement negative', () => {
    const steps = [quote(...many('sword', 2)), claim(0, ['sword', 50], ['sword', 300])];
    expect(run(steps)[1]).toEqual({ payout: 200, remainingCap: 3800 });
  });

  it('rounds only the final payout, downwards', () => {
    const sword = { type: 'sword', enchantment: 8 };
    expect(claimOn(sword, 301)).toEqual({ payout: 50, remainingCap: 1950 });
    const two = [quote(sword, sword), claim(0, ['sword', 301], ['sword', 301])];
    expect(run(two)[1]).toMatchObject({ payout: 101 });
  });

  it('matches damages of one type to the items in quote order', () => {
    const steps = [
      quote({ type: 'sword', enchantment: 8 }, { type: 'sword' }),
      claim(0, ['sword', 1000], ['sword', 200]),
    ];
    expect(run(steps)[1]).toMatchObject({ payout: 500 });
  });

  it('exhausts the cap over several claims, per policy', () => {
    const steps = [
      quote({ type: 'potion' }),
      quote({ type: 'potion' }),
      claim(0, ['potion', 600]),
      claim(0, ['potion', 600]),
      claim(0, ['potion', 600]),
      claim(1, ['potion', 600]),
    ];
    expect(run(steps).slice(2)).toEqual([
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 500, remainingCap: 300 },
    ]);
  });

  it('ignores the block price in the insurance sum', () => {
    expect(run([quote(...many('rune', 3)), claim(0)])[1]).toEqual({
      payout: 0,
      remainingCap: 1500,
    });
  });
});

describe('invalid input', () => {
  const sword = quote({ type: 'sword' });
  it.each([
    ['unknown item type', [quote({ type: 'broom' })]],
    ['inherited property name as type', [quote({ type: 'toString' })]],
    ['unknown damage type', [sword, claim(0, ['broom', 200])]],
    ['uncovered damage type', [sword, claim(0, ['amulet', 200])]],
    ['more damages than items', [sword, claim(0, ['sword', 200], ['sword', 200])]],
    ['negative amount', [sword, claim(0, ['sword', -1])]],
    ['missing policy', [sword, claim(7)]],
    ['policy index of a claim', [sword, claim(0), claim(1)]],
    ['policy created later', [claim(1), sword]],
    ['unknown op', [{ op: 'refund' }]],
    ['mistyped enchantment', [quote({ type: 'sword', enchantment: '9' })]],
  ])('rejects %s', (_name, steps) => {
    expect(() => run(steps)).toThrow(expect.objectContaining({ name: 'InvalidInputError' }));
  });
});
