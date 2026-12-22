import { describe, expect, it } from 'vitest';
import { createPolicy, processClaim } from './claims';
import type { Item } from './types';

const sword = (overrides: Partial<Item> = {}): Item => ({
  type: 'sword',
  material: 'steel',
  enchantment: 3,
  cursed: false,
  ...overrides,
});

const claim = (items: Item[], damages: Array<{ itemType: string; amount: number }>) => {
  const policy = createPolicy(items);
  return processClaim(policy, { cause: 'test', damages });
};

describe('claims: deductible and reimbursement', () => {
  it('deducts 100 G once per damaged item', () => {
    const items = [sword(), { type: 'amulet', material: 'silver', enchantment: 2 }];
    // sword 500 - 100, amulet 300 - 100
    expect(claim(items, [
      { itemType: 'sword', amount: 500 },
      { itemType: 'amulet', amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it('reimburses ordinary damage in full minus the deductible', () => {
    const items = [sword()];
    expect(claim(items, [{ itemType: 'sword', amount: 500 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });

  it('never pays out a negative amount', () => {
    const items = [sword()];
    expect(claim(items, [{ itemType: 'sword', amount: 50 }]).payout).toBe(0);
  });
});

describe('claims: special clauses', () => {
  it('reimburses damage to highly enchanted items at 50 %', () => {
    const items = [sword({ enchantment: 9 })];
    // 1000 / 2 - 100
    expect(claim(items, [{ itemType: 'sword', amount: 1000 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });

  it('reimburses dragon material in full', () => {
    const items = [sword({ material: 'dragon', enchantment: 3 })];
    // 800 - 100
    expect(claim(items, [{ itemType: 'sword', amount: 800 }])).toEqual({
      payout: 700,
      remainingCap: 1300,
    });
  });

  it('lets the high-enchantment clause win when both clauses apply', () => {
    const items = [sword({ material: 'dragon', enchantment: 9 })];
    // 1000 / 2 - 100
    expect(claim(items, [{ itemType: 'sword', amount: 1000 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });

  it('applies the high-enchantment clause at exactly 8', () => {
    const items = [sword({ material: 'dragon', enchantment: 8 })];
    expect(claim(items, [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
  });

  it('does not apply the high-enchantment clause at 7', () => {
    const items = [sword({ enchantment: 7 })];
    expect(claim(items, [{ itemType: 'sword', amount: 1000 }]).payout).toBe(900);
  });
});

describe('claims: policy cap', () => {
  it('caps the payout at twice the insurance sum', () => {
    const items = [sword()];
    expect(claim(items, [{ itemType: 'sword', amount: 1500 }])).toEqual({
      payout: 1400,
      remainingCap: 600,
    });
  });

  it('reduces later payouts to the remaining cap', () => {
    const policy = createPolicy([sword()]);
    const first = processClaim(policy, { cause: 'a', damages: [{ itemType: 'sword', amount: 1500 }] });
    const second = processClaim(policy, { cause: 'b', damages: [{ itemType: 'sword', amount: 1500 }] });
    expect(first).toEqual({ payout: 1400, remainingCap: 600 });
    expect(second).toEqual({ payout: 600, remainingCap: 0 });
  });

  it('pays nothing once the cap is exhausted', () => {
    const policy = createPolicy([sword()]);
    processClaim(policy, { cause: 'a', damages: [{ itemType: 'sword', amount: 1500 }] });
    processClaim(policy, { cause: 'b', damages: [{ itemType: 'sword', amount: 1500 }] });
    const third = processClaim(policy, { cause: 'c', damages: [{ itemType: 'sword', amount: 500 }] });
    expect(third).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('uses the unmodified insurance sum for the cap', () => {
    // cursed sword: insurance value 1000 -> cap 2000
    const items = [sword({ cursed: true })];
    expect(claim(items, [{ itemType: 'sword', amount: 500 }]).remainingCap).toBe(1600);
  });

  it('counts the block insurance value in the cap', () => {
    // sword + 3 runes = 1000 + 750 = 1750, cap 3500
    const items = [sword(), { type: 'rune' }, { type: 'rune' }, { type: 'rune' }];
    expect(claim(items, [{ itemType: 'sword', amount: 500 }]).remainingCap).toBe(3100);
  });
});

describe('claims: multiple items of the same type', () => {
  it('treats each damage entry as a separate damage with its own deductible', () => {
    const items = [sword(), sword()];
    expect(claim(items, [
      { itemType: 'sword', amount: 1500 },
      { itemType: 'sword', amount: 800 },
    ])).toEqual({ payout: 2100, remainingCap: 1900 });
  });
});

describe('claims: rejected claims', () => {
  it('rejects a damage entry for an item that is not insured', () => {
    expect(() => claim([sword()], [{ itemType: 'amulet', amount: 200 }])).toThrow(/amulet/);
  });

  it('rejects more damage entries of a type than insured items', () => {
    expect(() =>
      claim([sword()], [
        { itemType: 'sword', amount: 200 },
        { itemType: 'sword', amount: 200 },
      ]),
    ).toThrow(/sword/);
  });

  it('rejects an unknown item type', () => {
    expect(() => claim([sword()], [{ itemType: 'broomstick', amount: 200 }])).toThrow(/broomstick/);
  });

  it('rejects a negative damage amount', () => {
    expect(() => claim([sword()], [{ itemType: 'sword', amount: -200 }])).toThrow(/negative/);
  });
});
