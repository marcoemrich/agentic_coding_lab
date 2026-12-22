import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { quotePremium, runScenario, type Item, type Step } from './office.js';

const sword: Item = { type: 'sword' };
const quote = (items: Item[]): Step => ({ op: 'quote', items });
const claim = (amount: number, policy = 0, itemType = 'sword'): Step => ({
  op: 'claim', policy, incident: { cause: 'fire', damages: [{ itemType, amount }] },
});
const run = (steps: Step[], yearsWithMHPCO = 0) => runScenario({ customer: { yearsWithMHPCO }, steps }).results;

describe('premiums', () => {
  it.each([['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49], ['rune', 33], ['moonstone', 33]])(
    'prices %s', (type, premium) => expect(run([quote([{ type }])])).toEqual([{ premium }]),
  );
  it('sums items before applying customer modifiers and the single fee', () => {
    expect(quotePremium([{ type: 'sword' }, { type: 'amulet' }], 0, 0)).toBe(181);
  });
  it('applies curse and enchantment independently and cumulatively', () => {
    expect(quotePremium([{ ...sword, cursed: true }], 0, 0)).toBe(170);
    expect(quotePremium([{ ...sword, enchantment: 4 }], 0, 0)).toBe(115);
    expect(quotePremium([{ ...sword, enchantment: 5 }], 0, 0)).toBe(148);
    expect(quotePremium([{ ...sword, cursed: true, enchantment: 5 }], 0, 0)).toBe(220);
  });
  it('applies loyalty at exactly two years', () => {
    expect(quotePremium([sword], 1, 0)).toBe(115);
    expect(quotePremium([sword], 2, 0)).toBe(93);
    expect(quotePremium([sword], 20, 1)).toBe(73);
  });
  it('counts contracts, not claims, for the repeat discount', () => {
    expect(run([quote([sword]), claim(200), quote([sword]), quote([sword])]))
      .toEqual([{ premium: 115 }, { payout: 100, remainingCap: 1900 }, { premium: 90 }, { premium: 90 }]);
  });
  it.each([[1, 33], [2, 60], [3, 71], [4, 99], [6, 137]])('bundles %i alike components', (count, premium) => {
    expect(quotePremium(Array.from({ length: count }, () => ({ type: 'rune' })), 0, 0)).toBe(premium);
  });
  it('does not combine different component types or properties', () => {
    expect(quotePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }], 0, 0)).toBe(88);
    expect(quotePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune', cursed: true }], 0, 0)).toBe(102);
  });
  it('applies risk modifiers to component bundles', () => {
    expect(quotePremium(Array.from({ length: 3 }, () => ({ type: 'rune', cursed: true })), 0, 0)).toBe(104);
  });
  it('rounds once in the office favor and charges the fee even for an empty policy', () => {
    expect(quotePremium([{ type: 'rune' }], 2, 1)).toBe(22);
    expect(quotePremium([], 2, 1)).toBe(5);
  });
});

describe('claims', () => {
  it.each([[50, 0], [100, 0], [101, 1], [800, 700]])('deducts 100 from %i', (amount, payout) => {
    expect(run([quote([sword]), claim(amount)])[1]).toEqual({ payout, remainingCap: 2000 - payout });
  });
  it('deducts once per incident, not per damaged item', () => {
    expect(run([quote([sword, { type: 'amulet' }]), {
      op: 'claim', policy: 0, incident: { cause: 'accident', damages: [
        { itemType: 'sword', amount: 200 }, { itemType: 'amulet', amount: 300 },
      ] },
    }])[1]).toEqual({ payout: 400, remainingCap: 2800 });
  });
  it('halves high-enchantment damage before the deductible and rounds payout down', () => {
    expect(run([quote([{ ...sword, enchantment: 8 }]), claim(501)])[1]).toEqual({ payout: 150, remainingCap: 1850 });
    expect(run([quote([{ ...sword, enchantment: 7 }]), claim(501)])[1]).toEqual({ payout: 401, remainingCap: 1599 });
  });
  it('fully reimburses dragon material even at high enchantment', () => {
    expect(run([quote([{ ...sword, enchantment: 9, material: 'dragon' }]), claim(500)])[1])
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('caps cumulative payments and never pays beyond the exhausted cap', () => {
    expect(run([quote([sword]), claim(1600), claim(1000), claim(500)]).slice(1)).toEqual([
      { payout: 1500, remainingCap: 500 }, { payout: 500, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it('uses the full component insurance sum, not its bundled premium', () => {
    expect(run([quote(Array.from({ length: 3 }, () => ({ type: 'rune' }))), claim(5000, 0, 'rune')])[1])
      .toEqual({ payout: 1500, remainingCap: 0 });
  });
  it('keeps policies separate and references original step indices', () => {
    expect(run([quote([sword]), claim(200), quote([{ type: 'amulet' }]), claim(5000, 2, 'amulet'), claim(200)]).slice(3))
      .toEqual([{ payout: 1200, remainingCap: 0 }, { payout: 100, remainingCap: 1800 }]);
  });
  it('does not pay damage to uninsured items', () => {
    expect(run([quote([sword]), claim(1000, 0, 'staff')])[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('supports empty scenarios and damage events', () => {
    expect(run([])).toEqual([]);
    expect(run([quote([sword]), { op: 'claim', policy: 0, incident: { cause: 'none', damages: [] } }])[1])
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('rejects references to non-policies', () => {
    expect(() => run([claim(100)])).toThrow('No policy');
  });
});

describe('CLI', () => {
  it('reads stdin and emits only the JSON result', () => {
    const output = execFileSync('./claim-office', { encoding: 'utf8', input: JSON.stringify({
      customer: { yearsWithMHPCO: 5 }, steps: [quote([{ type: 'amulet' }]), claim(200, 0, 'amulet'), claim(250, 0, 'amulet')],
    }) });
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }] });
  });
  it('reports invalid input on stderr with a failing status', () => {
    const result = spawnSync('./claim-office', { encoding: 'utf8', input: '{' });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).not.toBe('');
  });
});
