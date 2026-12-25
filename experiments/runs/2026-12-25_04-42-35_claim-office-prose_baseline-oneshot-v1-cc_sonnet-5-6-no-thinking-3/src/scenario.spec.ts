import { execFileSync } from 'node:child_process';
import { Item } from './catalog';
import { Damage } from './claims';
import { runScenario, Step } from './scenario';

const sword: Item = { type: 'sword' };
const rune: Item = { type: 'rune' };
const quote = (...items: Item[]): Step => ({ op: 'quote', items });
const claim = (...damages: Damage[]): Step => ({
  op: 'claim',
  policy: 0,
  incident: { cause: 'fire', damages },
});
const run = (years: number, ...steps: Step[]) =>
  runScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const premium = (...items: Item[]) => run(0, quote(...items))[0];

describe('quote', () => {
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 27.5 + 5, rounded up
    ['moonstone', 33],
  ])('prices a %s', (type, expected) => {
    expect(premium({ type })).toEqual({ premium: expected });
  });

  it('adds item surcharges', () => {
    expect(premium({ ...sword, cursed: true })).toEqual({ premium: 170 });
    expect(premium({ ...sword, enchantment: 5 })).toEqual({ premium: 148 });
    expect(premium({ ...sword, enchantment: 4 })).toEqual({ premium: 115 });
  });

  it('offers a block price for three alike components only', () => {
    expect(premium(rune, rune, rune)).toEqual({ premium: 71 });
    expect(premium(rune, rune, rune, rune)).toEqual({ premium: 99 });
    expect(premium(rune, rune, { type: 'moonstone' })).toEqual({ premium: 88 });
  });

  it('leaves the cursed component outside the block regardless of order', () => {
    const cursed = { ...rune, cursed: true };
    expect(premium(cursed, rune, rune, rune)).toEqual(premium(rune, rune, rune, cursed));
  });

  it('applies loyalty and follow-up discounts', () => {
    expect(run(2, quote(sword), quote(sword))).toEqual([{ premium: 95 }, { premium: 70 }]);
  });
});

describe('claim', () => {
  const damage = { itemType: 'sword', amount: 500 };

  it('deducts 100 G once per event', () => {
    const results = run(0, quote(sword, sword), claim(damage, damage));
    expect(results[1]).toEqual({ payout: 900, remainingCap: 3100 });
  });

  it('halves damage to highly enchanted items, rounding down', () => {
    const results = run(0, quote({ ...sword, enchantment: 8 }), claim({ ...damage, amount: 501 }));
    expect(results[1]).toEqual({ payout: 150, remainingCap: 1850 });
  });

  it('fully reimburses dragon material even when highly enchanted', () => {
    const item = { ...sword, material: 'dragon', enchantment: 9 };
    expect(run(0, quote(item), claim(damage))[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('caps the total payout at twice the insurance sum', () => {
    const big = claim({ ...damage, amount: 1600 });
    expect(run(0, quote(sword), big, big).slice(1)).toEqual([
      { payout: 1500, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
    ]);
  });

  it('pays nothing for uninsured or small damage', () => {
    const results = run(0, quote(sword), claim({ itemType: 'amulet', amount: 500 }));
    expect(results[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('rejects a claim without a policy', () => {
    expect(() => run(0, claim(damage))).toThrow('no policy');
  });
});

describe('cli', () => {
  it('reads a scenario from stdin and writes results to stdout', () => {
    const input = JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [quote(sword)] });
    const output = execFileSync('./claim-office', { input, encoding: 'utf8' });
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 115 }] });
  });
});
