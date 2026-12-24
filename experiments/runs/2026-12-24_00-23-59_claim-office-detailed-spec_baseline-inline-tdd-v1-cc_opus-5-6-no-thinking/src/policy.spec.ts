import { describe, expect, it } from 'vitest';
import type { Item } from './catalog.js';
import { Policy } from './policy.js';

const claim = (items: Item[], ...amounts: number[]) =>
  new Policy(items).claim(amounts.map((amount) => ({ itemType: items[0].type, amount })));

describe('reimbursement', () => {
  it.each<[string, Item, number, number]>([
    ['ordinary item: full minus deductible', { type: 'sword' }, 500, 400],
    ['component', { type: 'rune' }, 200, 100],
    ['enchantment 7', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8: half', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon material', { type: 'sword', material: 'dragon' }, 500, 400],
    ['dragon and enchantment 8: half wins', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
    ['damage below the deductible pays nothing', { type: 'sword' }, 60, 0],
    ['rounds down', { type: 'sword', enchantment: 8 }, 301, 50],
  ])('%s', (_name, item, amount, payout) => {
    expect(claim([item], amount).payout).toBe(payout);
  });

  it('subtracts the deductible per damage entry', () => {
    expect(claim([{ type: 'sword' }, { type: 'sword' }], 500, 300).payout).toBe(600);
  });

  it('does not let a damage below the deductible reduce other reimbursements', () => {
    expect(claim([{ type: 'sword' }, { type: 'sword' }], 500, 50).payout).toBe(400);
  });

  it('rounds only the final payout', () => {
    const item = { type: 'sword', enchantment: 8 };
    expect(claim([item, item], 301, 301).payout).toBe(101);
  });

  it('matches damages of one type to the insured items of that type in listed order', () => {
    expect(claim([{ type: 'sword', enchantment: 8 }, { type: 'sword' }], 400, 1000).payout).toBe(1000);
  });

  it('pays nothing for a claim without damages', () => {
    expect(claim([{ type: 'sword' }])).toEqual({ payout: 0, remainingCap: 2000 });
  });
});

describe('policy cap', () => {
  it('is twice the sum of all insurance values, unaffected by blocks and surcharges', () => {
    const runes = [{ type: 'rune', cursed: true }, { type: 'rune' }, { type: 'rune' }];
    expect(claim([...runes, { type: 'sword' }, { type: 'sword' }])).toEqual({ payout: 0, remainingCap: 5500 });
  });

  it('is drawn down by successive claims until exhausted', () => {
    const policy = new Policy([{ type: 'sword' }]);
    const damages = [{ itemType: 'sword', amount: 1500 }];
    expect(policy.claim(damages)).toEqual({ payout: 1400, remainingCap: 600 });
    expect(policy.claim(damages)).toEqual({ payout: 600, remainingCap: 0 });
    expect(policy.claim(damages)).toEqual({ payout: 0, remainingCap: 0 });
  });
});

describe('invalid claims', () => {
  it.each([
    ['unknown item type', [{ itemType: 'broomstick', amount: 200 }]],
    ['item type not covered', [{ itemType: 'amulet', amount: 200 }]],
    ['more damages than covered items', [{ itemType: 'sword', amount: 200 }, { itemType: 'sword', amount: 200 }]],
    ['negative amount', [{ itemType: 'sword', amount: -1 }]],
  ])('rejects %s', (_name, damages) => {
    expect(() => new Policy([{ type: 'sword' }]).claim(damages)).toThrow();
  });
});
