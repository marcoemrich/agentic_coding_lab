import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { processScenario, type Item, type Scenario } from './claim-office.js';

function premium(items: Item[], yearsWithMHPCO = 0) {
  return processScenario({ customer: { yearsWithMHPCO }, steps: [{ op: 'quote', items }] }).results[0];
}
function claims(item: Item, amounts: number[], cause = 'fire') {
  return processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [{ op: 'quote', items: [item] }, ...amounts.map(amount => ({
      op: 'claim' as const, policy: 0,
      incident: { cause, damages: [{ itemType: item.type, amount }] },
    }))],
  }).results.slice(1);
}

describe('premiums', () => {
  it.each([['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49], ['rune', 33], ['moonstone', 33]])(
    'prices %s with initial assessment and processing', (type, expected) => {
      expect(premium([{ type }])).toEqual({ premium: expected });
    },
  );
  it('adds only one processing fee for a mixed contract', () => {
    expect(premium(['sword', 'amulet', 'staff', 'potion'].map(type => ({ type })))).toEqual({ premium: 313 });
  });
  it('applies curse and enchantment surcharges multiplicatively', () => {
    expect(premium([{ type: 'sword', cursed: true }])).toEqual({ premium: 170 });
    expect(premium([{ type: 'sword', enchantment: 5 }])).toEqual({ premium: 148 });
    expect(premium([{ type: 'sword', enchantment: 4 }])).toEqual({ premium: 115 });
    expect(premium([{ type: 'sword', cursed: true, enchantment: 5 }])).toEqual({ premium: 220 });
  });
  it('applies loyalty at two years, including on the first contract', () => {
    expect(premium([{ type: 'sword' }], 1)).toEqual({ premium: 115 });
    expect(premium([{ type: 'sword' }], 2)).toEqual({ premium: 93 });
  });
  it('discounts all contracts after the first and rounds upward only at the end', () => {
    const items = [{ type: 'rune' }];
    expect(processScenario({ customer: { yearsWithMHPCO: 2 }, steps: [
      { op: 'quote', items }, { op: 'quote', items }, { op: 'quote', items },
    ] }).results).toEqual([{ premium: 27 }, { premium: 22 }, { premium: 22 }]);
  });
  it.each([[0, 5], [1, 33], [2, 60], [3, 71], [4, 99], [6, 137], [7, 165]])(
    'prices %i alike components with repeated bundles and leftovers', (count, expected) => {
      expect(premium(Array.from({ length: count }, () => ({ type: 'rune' })))).toEqual({ premium: expected });
    },
  );
  it('does not bundle different component types', () => {
    expect(premium([{ type: 'rune' }, { type: 'moonstone' }, { type: 'rune' }])).toEqual({ premium: 88 });
  });
  it('applies risk surcharges to bundled components', () => {
    expect(premium(Array.from({ length: 3 }, () => ({ type: 'rune', cursed: true })))).toEqual({ premium: 104 });
  });
});

describe('claims', () => {
  it('deducts 100 G from ordinary damage', () => {
    expect(claims({ type: 'sword' }, [200])).toEqual([{ payout: 100, remainingCap: 1900 }]);
  });
  it('never pays a negative amount', () => {
    expect(claims({ type: 'sword' }, [0, 99, 100])).toEqual(Array(3).fill({ payout: 0, remainingCap: 2000 }));
  });
  it('applies a fresh deductible per event and exhausts the cumulative cap', () => {
    expect(claims({ type: 'sword' }, [1000, 1000, 1000, 1000])).toEqual([
      { payout: 900, remainingCap: 1100 }, { payout: 900, remainingCap: 200 },
      { payout: 200, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it('halves enchantment eight damage before the deductible and rounds payout down', () => {
    expect(claims({ type: 'staff', enchantment: 8 }, [501])).toEqual([{ payout: 150, remainingCap: 1450 }]);
    expect(claims({ type: 'staff', enchantment: 7 }, [501])).toEqual([{ payout: 401, remainingCap: 1199 }]);
  });
  it('reimburses dragon material fully even when highly enchanted', () => {
    expect(claims({ type: 'staff', material: 'dragon', enchantment: 9 }, [501])).toEqual([{ payout: 401, remainingCap: 1199 }]);
  });
  it('aggregates an event before deducting and rounding; ignores uninsured damage', () => {
    expect(processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'rune', enchantment: 8 }, { type: 'moonstone', enchantment: 8 }] },
      { op: 'claim', policy: 0, incident: { cause: 'curse', damages: [
        { itemType: 'rune', amount: 201 }, { itemType: 'moonstone', amount: 201 },
        { itemType: 'sword', amount: 10000 },
      ] } },
    ] }).results[1]).toEqual({ payout: 101, remainingCap: 899 });
  });
  it('keeps the full insurance sum for discounted bundles', () => {
    expect(processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: Array.from({ length: 3 }, () => ({ type: 'rune' })) },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'rune', amount: 10000 }] } },
    ] }).results[1]).toEqual({ payout: 1500, remainingCap: 0 });
  });
  it('uses step indexes rather than quote indexes and isolates policy caps', () => {
    const scenario: Scenario = { customer: { yearsWithMHPCO: 5 }, steps: [
      { op: 'quote', items: [{ type: 'amulet' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      { op: 'quote', items: [{ type: 'potion' }] },
      { op: 'claim', policy: 2, incident: { cause: 'spell mishap', damages: [{ itemType: 'potion', amount: 250 }] } },
      { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
    ] };
    expect(processScenario(scenario).results).toEqual([
      { premium: 58 }, { payout: 100, remainingCap: 1100 }, { premium: 33 },
      { payout: 150, remainingCap: 650 }, { payout: 150, remainingCap: 950 },
    ]);
  });
  it('rejects references to nonexistent policies', () => {
    expect(() => processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [] } },
    ] })).toThrow('No policy');
  });
});

describe('CLI', () => {
  it('reads stdin and prints only the JSON result', () => {
    const result = spawnSync('./claim-office', { encoding: 'utf8', input: JSON.stringify({
      customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{ type: 'sword' }] }],
    }) });
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 115 }] });
  });
  it('reports malformed input on stderr with a failing exit status', () => {
    const result = spawnSync('./claim-office', { encoding: 'utf8', input: '{' });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).not.toBe('');
  });
});
