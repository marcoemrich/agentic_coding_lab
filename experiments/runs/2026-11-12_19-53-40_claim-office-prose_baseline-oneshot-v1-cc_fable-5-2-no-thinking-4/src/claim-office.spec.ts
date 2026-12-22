import { describe, expect, it } from 'vitest';
import { processScenario } from './claim-office';
import type { ClaimStep, Item, QuoteStep, Scenario } from './types';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});

const quote = (...items: Item[]): QuoteStep => ({ op: 'quote', items });

const claim = (policy: number, itemType: string, amount: number): ClaimStep => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

const scenario = (yearsWithMHPCO: number, ...steps: Scenario['steps']): Scenario => ({
  customer: { yearsWithMHPCO },
  steps,
});

describe('processScenario', () => {
  it('returns no results for a scenario without steps', () => {
    expect(processScenario(scenario(0))).toEqual({ results: [] });
  });

  it('quotes a first insurance for a new customer', () => {
    expect(processScenario(scenario(0, quote(item('sword'))))).toEqual({
      results: [{ premium: 115 }],
    });
  });

  it('processes a quote followed by two claims against its policy', () => {
    const result = processScenario(
      scenario(5, quote(item('amulet')), claim(0, 'amulet', 200), claim(0, 'amulet', 250)),
    );
    expect(result).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('treats the first quote as first insurance and later quotes as follow-up contracts', () => {
    const result = processScenario(
      scenario(0, quote(item('sword')), quote(item('sword')), quote(item('sword'))),
    );
    expect(result).toEqual({ results: [{ premium: 115 }, { premium: 90 }, { premium: 90 }] });
  });

  it('does not count claims as contracts', () => {
    const result = processScenario(
      scenario(0, quote(item('sword')), claim(0, 'sword', 300), quote(item('sword'))),
    );
    expect(result.results[2]).toEqual({ premium: 90 });
  });

  it('exhausts the cap of a policy over several claims', () => {
    const result = processScenario(
      scenario(
        0,
        quote(item('potion')),
        claim(0, 'potion', 700),
        claim(0, 'potion', 500),
        claim(0, 'potion', 500),
      ),
    );
    expect(result.results.slice(1)).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('keeps the caps of different policies apart', () => {
    const result = processScenario(
      scenario(
        0,
        quote(item('potion')),
        quote(item('sword')),
        claim(1, 'sword', 600),
        claim(0, 'potion', 300),
        claim(1, 'sword', 300),
      ),
    );
    expect(result.results.slice(2)).toEqual([
      { payout: 500, remainingCap: 1500 },
      { payout: 200, remainingCap: 600 },
      { payout: 200, remainingCap: 1300 },
    ]);
  });

  it('settles claims by the items of the referenced policy', () => {
    const result = processScenario(
      scenario(
        0,
        quote(item('sword', { enchantment: 8 })),
        quote(item('sword')),
        claim(0, 'sword', 300),
        claim(1, 'sword', 300),
      ),
    );
    expect(result.results.slice(2)).toEqual([
      { payout: 50, remainingCap: 1950 },
      { payout: 200, remainingCap: 1800 },
    ]);
  });

  it.each([
    ['a later quote step', scenario(0, claim(1, 'sword', 300), quote(item('sword')))],
    ['a claim step', scenario(0, quote(item('sword')), claim(0, 'sword', 300), claim(1, 'sword', 300))],
    ['itself', scenario(0, claim(0, 'sword', 300))],
    ['a missing step', scenario(0, quote(item('sword')), claim(5, 'sword', 300))],
    ['a negative index', scenario(0, quote(item('sword')), claim(-1, 'sword', 300))],
  ])('rejects a claim referring to %s', (_, invalid) => {
    expect(() => processScenario(invalid)).toThrow(/is not an earlier quote step/);
  });
});
