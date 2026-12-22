import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { quote, runScenario, type Item, type Scenario } from './claim-office.js';

const newcomer = { yearsWithMHPCO: 0 };
const loyal = { yearsWithMHPCO: 2 };
const copies = (count: number, item: Item): Item[] => Array.from({ length: count }, () => ({ ...item }));
function claims(items: Item[], amounts: number[], itemType = items[0].type): Scenario {
  return {
    customer: newcomer,
    steps: [
      { op: 'quote', items },
      ...amounts.map(amount => ({
        op: 'claim' as const, policy: 0,
        incident: { cause: 'fire', damages: [{ itemType, amount }] },
      })),
    ],
  };
}

describe('premiums', () => {
  it.each([
    ['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49],
    ['rune', 33], ['moonstone', 33], ['other component', 33],
  ])('prices %s', (type, premium) => {
    expect(quote([{ type }], newcomer)).toBe(premium);
  });

  it.each([
    [2, 60], [3, 71], [4, 99], [6, 137], [7, 165],
  ])('groups %i alike components into triples', (count, premium) => {
    expect(quote(copies(count, { type: 'rune' }), newcomer)).toBe(premium);
  });

  it('does not combine unlike component types or different properties', () => {
    expect(quote([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }], newcomer)).toBe(88);
    expect(quote([{ type: 'rune' }, { type: 'rune' }, { type: 'rune', cursed: true }], newcomer)).toBe(102);
  });

  it('applies risk to component bundles', () => {
    expect(quote(copies(3, { type: 'rune', cursed: true }), newcomer)).toBe(104);
  });

  it.each([
    [{ type: 'sword', cursed: true }, 170],
    [{ type: 'sword', enchantment: 4 }, 115],
    [{ type: 'sword', enchantment: 5 }, 148],
    [{ type: 'sword', enchantment: 8, cursed: true }, 203],
  ])('applies item risk modifiers to %j', (item, expected) => {
    expect(quote([item], newcomer)).toBe(expected);
  });

  it('applies risk only to the affected item', () => {
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }], newcomer)).toBe(236);
  });

  it('applies loyalty at the two-year threshold and repeat contract discount', () => {
    expect(quote([{ type: 'sword' }], { yearsWithMHPCO: 1 })).toBe(115);
    expect(quote([{ type: 'sword' }], loyal)).toBe(93);
    expect(quote([{ type: 'sword' }], newcomer, 1)).toBe(90);
    expect(quote([{ type: 'sword' }], loyal, 1)).toBe(73);
    expect(quote([{ type: 'amulet' }], loyal, 2)).toBe(46);
  });

  it('charges one processing fee, including for an empty policy', () => {
    expect(quote([], newcomer)).toBe(5);
    expect(quote([{ type: 'sword' }, { type: 'staff' }], newcomer)).toBe(203);
  });
});

describe('claims', () => {
  it('subtracts the deductible per event and tracks the cumulative policy cap', () => {
    expect(runScenario(claims([{ type: 'sword' }], [50, 100, 101, 600, 5000, 400])).results).toEqual([
      { premium: 115 },
      { payout: 0, remainingCap: 2000 },
      { payout: 0, remainingCap: 2000 },
      { payout: 1, remainingCap: 1999 },
      { payout: 500, remainingCap: 1499 },
      { payout: 1499, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it.each([
    [{ type: 'staff', enchantment: 7 }, 301],
    [{ type: 'staff', enchantment: 8 }, 100],
    [{ type: 'staff', enchantment: 10, material: 'dragon' }, 301],
    [{ type: 'staff', material: 'dragon' }, 301],
  ])('settles damage to %j with rounding in the office favor', (item, payout) => {
    expect(runScenario(claims([item], [401])).results[1]).toEqual({ payout, remainingCap: 1600 - payout });
  });

  it('aggregates covered damage before applying one deductible', () => {
    const scenario: Scenario = {
      customer: newcomer,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }, { type: 'amulet', enchantment: 8 }] },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [
          { itemType: 'sword', amount: 200 }, { itemType: 'amulet', amount: 301 },
          { itemType: 'uninsured', amount: 10000 },
        ] } },
      ],
    };
    expect(runScenario(scenario).results[1]).toEqual({ payout: 250, remainingCap: 2950 });
  });

  it('uses full component insurance values despite bundle discounts', () => {
    expect(runScenario(claims(copies(3, { type: 'rune' }), [10000])).results[1])
      .toEqual({ payout: 1500, remainingCap: 0 });
  });

  it('handles empty damage and uninsured items without consuming cap', () => {
    const scenario = claims([{ type: 'potion' }], [500], 'sword');
    scenario.steps.push({ op: 'claim', policy: 0, incident: { cause: 'none', damages: [] } });
    expect(runScenario(scenario).results.slice(1)).toEqual([
      { payout: 0, remainingCap: 800 }, { payout: 0, remainingCap: 800 },
    ]);
  });

  it('indexes policies by step, with independent caps and sequential discounts', () => {
    const scenario = claims([{ type: 'sword' }], [1100]);
    scenario.steps.push(
      { op: 'quote', items: [{ type: 'amulet' }] },
      { op: 'claim', policy: 2, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 2000 }] } },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 2000 }] } },
    );
    expect(runScenario(scenario).results).toEqual([
      { premium: 115 }, { payout: 1000, remainingCap: 1000 }, { premium: 56 },
      { payout: 1200, remainingCap: 0 }, { payout: 1000, remainingCap: 0 },
    ]);
  });

  it('rejects references to nonexistent policies', () => {
    expect(() => runScenario({ customer: newcomer, steps: [
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [] } },
    ] })).toThrow('No policy');
  });
});

describe('CLI', () => {
  it('reads one JSON scenario and emits only the result JSON', () => {
    const result = spawnSync('./claim-office', {
      input: JSON.stringify(claims([{ type: 'amulet' }], [200, 250])), encoding: 'utf8',
    });
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [
      { premium: 71 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 },
    ] });
  });

  it('accepts an empty scenario', () => {
    expect(runScenario({ customer: newcomer, steps: [] })).toEqual({ results: [] });
  });

  it('reports malformed input on stderr with a nonzero exit code', () => {
    const result = spawnSync('./claim-office', { input: '{', encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr.length).toBeGreaterThan(0);
  });
});
