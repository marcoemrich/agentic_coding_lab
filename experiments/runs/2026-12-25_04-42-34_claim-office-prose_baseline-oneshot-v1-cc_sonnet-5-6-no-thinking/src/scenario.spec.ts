import { execFileSync } from 'node:child_process';
import { runScenario, Step } from './scenario';
import { Item } from './catalog';

const run = (steps: Step[], years = 0) =>
  runScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const quote = (...items: Item[]): Step => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]): Step => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const premium = (items: Item[], years = 0) => run([quote(...items)], years)[0];
const runes = (n: number): Item[] => Array.from({ length: n }, () => ({ type: 'rune' }));

describe('quote', () => {
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 27.5 rounds up, plus fee
    ['moonstone', 33],
  ])('prices a first %s', (type, expected) => {
    expect(premium([{ type }])).toEqual({ premium: expected });
  });

  it.each([
    [2, 60],
    [3, 71],
    [4, 99],
    [6, 137],
  ])('prices %i alike components', (count, expected) => {
    expect(premium(runes(count))).toEqual({ premium: expected });
  });

  it('gives no block price to unlike components', () => {
    expect(premium([...runes(2), { type: 'moonstone' }])).toEqual({ premium: 88 });
  });

  it('adds item surcharges only to the affected item', () => {
    const items = [{ type: 'sword', cursed: true, enchantment: 5 }, { type: 'amulet' }];
    expect(premium(items)).toEqual({ premium: 269 }); // (160 + 80) * 1.1 + 5
  });

  it('applies the loyalty discount from two years', () => {
    expect(premium([{ type: 'sword' }], 2)).toEqual({ premium: 95 });
    expect(premium([{ type: 'sword' }], 1)).toEqual({ premium: 115 });
  });

  it('discounts contracts after the first', () => {
    const sword = quote({ type: 'sword' });
    expect(run([sword, sword])).toEqual([{ premium: 115 }, { premium: 90 }]);
  });
});

describe('claim', () => {
  it('deducts once per event and tracks the cap', () => {
    const results = run([
      quote({ type: 'sword' }, { type: 'amulet' }),
      claim(0, ['sword', 300], ['amulet', 200]),
      claim(0, ['sword', 5000]),
    ]);
    expect(results.slice(1)).toEqual([
      { payout: 400, remainingCap: 2800 },
      { payout: 2800, remainingCap: 0 },
    ]);
  });

  it.each([
    [{ type: 'sword', enchantment: 8 }, 401, 100],
    [{ type: 'sword', enchantment: 7 }, 400, 300],
    [{ type: 'sword', material: 'dragon' }, 400, 300],
    [{ type: 'sword', material: 'dragon', enchantment: 9 }, 400, 100],
    [{ type: 'sword' }, 50, 0],
  ])('reimburses %o damaged by %i with %i', (item, amount, payout) => {
    const [, result] = run([quote(item), claim(0, ['sword', amount])]);
    expect(result).toEqual({ payout, remainingCap: 2000 - payout });
  });

  it('matches several damages to distinct items of one type', () => {
    const [, result] = run([
      quote({ type: 'sword' }, { type: 'sword', enchantment: 8 }),
      claim(0, ['sword', 400], ['sword', 400]),
    ]);
    expect(result).toEqual({ payout: 500, remainingCap: 3500 });
  });

  it.each([
    ['an uninsured item', claim(0, ['staff', 200])],
    ['more items than insured', claim(0, ['sword', 200], ['sword', 200])],
    ['a negative amount', claim(0, ['sword', -1])],
    ['a missing policy', claim(1, ['sword', 200])],
  ])('rejects %s', (_name, step) => {
    expect(() => run([quote({ type: 'sword' }), step])).toThrow();
  });
});

describe('claim-office executable', () => {
  const cli = (input: string) =>
    execFileSync('bin/claim-office', { input, encoding: 'utf8', stdio: 'pipe' });

  it('reads a scenario from stdin and writes results to stdout', () => {
    const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [quote({ type: 'sword' })] };
    expect(JSON.parse(cli(JSON.stringify(scenario)))).toEqual({ results: [{ premium: 115 }] });
  });

  it('fails on invalid input', () => {
    expect(() => cli('nonsense')).toThrow(/claim-office:/);
  });
});
