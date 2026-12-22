import { describe, expect, it } from 'vitest';
import type { Item, Step } from './model';
import { runScenario, ScenarioError } from './office';

const quote = (...items: Item[]): Step => ({ op: 'quote', items });
const claim = (policy: number, itemType: string, amount: number): Step => ({
  op: 'claim',
  policy,
  incident: { cause: 'spell mishap', damages: [{ itemType, amount }] },
});
const run = (yearsWithMHPCO: number, ...steps: Step[]) =>
  runScenario({ customer: { yearsWithMHPCO }, steps }).results;

describe('runScenario', () => {
  it('returns no results for no steps', () => {
    expect(run(0)).toEqual([]);
  });

  it('quotes a first insurance (schema example 1)', () => {
    expect(run(0, quote({ type: 'sword', material: 'steel', enchantment: 3, cursed: false }))).toEqual([
      { premium: 115 },
    ]);
  });

  it('tracks the remaining cap across claims (schema example 2)', () => {
    const results = run(
      5,
      quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
      claim(0, 'amulet', 200),
      claim(0, 'amulet', 250),
    );
    expect(results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('treats only the first quote as first insurance', () => {
    expect(run(0, quote({ type: 'sword' }), quote({ type: 'sword' }), quote({ type: 'sword' }))).toEqual([
      { premium: 115 },
      { premium: 90 },
      { premium: 90 },
    ]);
  });

  it('does not count claims as contracts', () => {
    expect(run(0, quote({ type: 'sword' }), claim(0, 'sword', 300), quote({ type: 'sword' }))).toEqual([
      { premium: 115 },
      { payout: 200, remainingCap: 1800 },
      { premium: 90 },
    ]);
  });

  it('keeps a separate cap per policy, addressed by step index', () => {
    const results = run(
      0,
      quote({ type: 'potion' }),
      claim(0, 'potion', 700),
      quote({ type: 'sword', enchantment: 8 }),
      claim(2, 'sword', 1000),
      claim(0, 'potion', 700),
      claim(0, 'potion', 700),
      claim(2, 'sword', 300),
    );
    expect(results).toEqual([
      { premium: 49 },
      { payout: 600, remainingCap: 200 },
      // 100 * 1.3 * 0.85 = 110.5 -> 111, + 5
      { premium: 116 },
      { payout: 400, remainingCap: 1600 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 50, remainingCap: 1550 },
    ]);
  });

  it('settles a claim only against the items of the referenced policy', () => {
    expect(run(0, quote({ type: 'sword' }), quote({ type: 'staff' }), claim(0, 'staff', 500))).toEqual([
      { premium: 115 },
      { premium: 73 },
      { payout: 0, remainingCap: 2000 },
    ]);
  });

  it.each([
    ['a later step', [claim(1, 'sword', 300), quote({ type: 'sword' })]],
    ['a claim step', [quote({ type: 'sword' }), claim(0, 'sword', 300), claim(1, 'sword', 300)]],
    ['a step that does not exist', [quote({ type: 'sword' }), claim(5, 'sword', 300)]],
    ['a negative index', [quote({ type: 'sword' }), claim(-1, 'sword', 300)]],
  ])('rejects a claim that refers to %s', (_, steps) => {
    expect(() => run(0, ...steps)).toThrow(ScenarioError);
  });
});
