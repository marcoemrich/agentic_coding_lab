import { describe, expect, it } from 'vitest';
import { runScenario } from './office';
import { InputError } from './types';
import type { ClaimStep, QuoteStep } from './types';

const quote = (...types: string[]): QuoteStep => ({
  op: 'quote',
  items: types.map((type) => ({ type })),
});

const claim = (policy: number, itemType: string, amount: number): ClaimStep => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

describe('runScenario', () => {
  it('returns no results for a scenario without steps', () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [] })).toEqual({ results: [] });
  });

  it('quotes a first insurance for a new customer', () => {
    const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [quote('sword')] };
    expect(runScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it('processes a quote followed by two claims against its policy', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [quote('amulet'), claim(0, 'amulet', 200), claim(0, 'amulet', 250)],
    };
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('treats the first quote as first insurance and discounts every later contract', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [quote('sword'), quote('sword'), quote('sword')],
    };
    expect(runScenario(scenario).results).toEqual([
      { premium: 115 },
      { premium: 90 },
      { premium: 90 },
    ]);
  });

  it('caps the total payout of a policy at twice its insurance sum', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        quote('potion'),
        claim(0, 'potion', 700),
        claim(0, 'potion', 500),
        claim(0, 'potion', 500),
      ],
    };
    expect(runScenario(scenario).results.slice(1)).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('keeps a separate cap per policy, addressed by the index of its quote step', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        quote('potion'),
        claim(0, 'potion', 300),
        quote('sword', 'rune'),
        claim(2, 'sword', 600),
        claim(0, 'potion', 300),
      ],
    };
    expect(runScenario(scenario).results).toEqual([
      { premium: 49 },
      { payout: 200, remainingCap: 600 },
      // (100 + 25) * 0.85 = 106.25, + 5 = 111.25
      { premium: 112 },
      { payout: 500, remainingCap: 2000 },
      { payout: 200, remainingCap: 400 },
    ]);
  });

  it('rejects a claim against a step that is not a quote', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [quote('potion'), claim(0, 'potion', 300), claim(1, 'potion', 300)],
    };
    expect(() => runScenario(scenario)).toThrow(InputError);
    expect(() => runScenario(scenario)).toThrow('steps[2].policy');
  });

  it('rejects a claim against a policy that is quoted only later', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [claim(1, 'potion', 300), quote('potion')],
    };
    expect(() => runScenario(scenario)).toThrow(InputError);
  });

  it('rejects a claim against a step that does not exist', () => {
    const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [claim(-1, 'potion', 300)] };
    expect(() => runScenario(scenario)).toThrow(InputError);
  });
});
