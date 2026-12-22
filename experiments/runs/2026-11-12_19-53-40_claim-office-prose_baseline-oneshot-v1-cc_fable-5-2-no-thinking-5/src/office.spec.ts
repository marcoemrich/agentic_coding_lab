import { describe, expect, it } from 'vitest';
import type { Damage } from './claim';
import type { Item } from './items';
import { processScenario } from './office';
import type { Step } from './scenario';

const item = (type: string, overrides: Partial<Item> = {}): Item => ({
  type,
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...overrides,
});
const quote = (...items: Item[]): Step => ({ op: 'quote', items });
const claim = (policy: number, ...damages: Damage[]): Step => ({ op: 'claim', policy, damages });

const process = (yearsWithMHPCO: number, ...steps: Step[]) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;

describe('processScenario', () => {
  it('yields no results for a scenario without steps', () => {
    expect(process(0)).toEqual([]);
  });

  it('quotes a premium (schema example 1)', () => {
    expect(process(0, quote(item('sword', { enchantment: 3 })))).toEqual([{ premium: 115 }]);
  });

  it('settles claims against a quoted policy (schema example 2)', () => {
    const results = process(
      5,
      quote(item('amulet', { material: 'silver', enchantment: 2 })),
      claim(0, { itemType: 'amulet', amount: 200 }),
      claim(0, { itemType: 'amulet', amount: 250 }),
    );
    expect(results).toEqual([{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }]);
  });

  it('charges the initial assessment surcharge on the first quote only, and discounts every later one', () => {
    const results = process(0, quote(item('sword')), quote(item('sword')), quote(item('sword')));
    expect(results).toEqual([{ premium: 115 }, { premium: 90 }, { premium: 90 }]);
  });

  it('grants the loyalty discount on every quote of a long-standing customer', () => {
    const results = process(2, quote(item('sword')), quote(item('sword')));
    expect(results).toEqual([{ premium: 93 }, { premium: 73 }]);
  });

  it('uses up the cap of a policy across its claims', () => {
    const results = process(
      0,
      quote(item('potion')),
      claim(0, { itemType: 'potion', amount: 600 }),
      claim(0, { itemType: 'potion', amount: 600 }),
      claim(0, { itemType: 'potion', amount: 600 }),
    );
    expect(results.slice(1)).toEqual([
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('keeps the caps of different policies apart, addressing them by step index', () => {
    const results = process(
      0,
      quote(item('potion')),
      claim(0, { itemType: 'potion', amount: 300 }),
      quote(item('sword', { enchantment: 8 })),
      claim(2, { itemType: 'sword', amount: 1000 }),
      claim(0, { itemType: 'potion', amount: 300 }),
    );
    expect(results).toEqual([
      { premium: 49 },
      { payout: 200, remainingCap: 600 },
      { premium: 116 }, // 100 + 30 % = 130, - 15 % = 110.5, rounded up to 111, + 5
      { payout: 400, remainingCap: 1600 },
      { payout: 200, remainingCap: 400 },
    ]);
  });

  it('reimburses according to the items of the policy the claim is filed against', () => {
    const results = process(
      0,
      quote(item('sword', { enchantment: 8 })),
      quote(item('sword', { material: 'dragon', enchantment: 8 })),
      claim(0, { itemType: 'sword', amount: 500 }),
      claim(1, { itemType: 'sword', amount: 500 }),
    );
    expect(results.slice(2)).toEqual([
      { payout: 150, remainingCap: 1850 },
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it.each([
    ['a step that does not exist', [quote(item('sword')), claim(5)], 'steps[1].policy'],
    ['a negative step index', [quote(item('sword')), claim(-1)], 'steps[1].policy'],
    ['a later quote step', [claim(1), quote(item('sword'))], 'steps[0].policy'],
    ['a claim step', [quote(item('sword')), claim(0), claim(1)], 'steps[2].policy'],
    ['itself', [claim(0)], 'steps[0].policy'],
  ])('rejects a claim against %s', (_description, steps, path) => {
    expect(() => process(0, ...steps)).toThrow(`${path} must be the index of an earlier quote step`);
  });
});
