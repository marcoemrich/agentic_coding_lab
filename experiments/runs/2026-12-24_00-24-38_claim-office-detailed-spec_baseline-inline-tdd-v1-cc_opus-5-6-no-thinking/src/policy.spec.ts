import { describe, expect, it } from 'vitest';
import type { Item } from './catalog';
import { Policy } from './policy';

const damage = (itemType: string, amount: number) => ({ itemType, amount });
const claimOne = (item: Item, amount: number) =>
  new Policy([item]).claim([damage(item.type, amount)]).payout;

describe('Policy: reimbursement of a single damage', () => {
  it.each<[string, Item, number, number]>([
    ['plain item in full minus deductible', { type: 'sword' }, 500, 400],
    ['component in full minus deductible', { type: 'rune' }, 200, 100],
    ['enchantment 8 at 50 %', { type: 'sword', enchantment: 8 }, 500, 150],
    ['enchantment 7 in full', { type: 'sword', enchantment: 7 }, 500, 400],
    ['dragon material in full', { type: 'sword', material: 'dragon' }, 500, 400],
    ['50 % clause before dragon clause', { type: 'sword', material: 'dragon', enchantment: 9 }, 500, 150],
    ['odd halves rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['nothing below the deductible', { type: 'sword' }, 60, 0],
  ])('%s', (_name, item, amount, payout) => {
    expect(claimOne(item, amount)).toBe(payout);
  });
});

describe('Policy: several damages', () => {
  it('subtracts the deductible for every entry', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'sword' }]);
    expect(policy.claim([damage('sword', 300), damage('sword', 400)]).payout).toBe(500);
  });

  it('does not offset a damage below the deductible against others', () => {
    const policy = new Policy([{ type: 'sword' }, { type: 'amulet' }]);
    expect(policy.claim([damage('sword', 300), damage('amulet', 50)]).payout).toBe(200);
  });

  it('rounds only the final payout', () => {
    const items = [{ type: 'sword', enchantment: 8 }, { type: 'staff', enchantment: 8 }];
    expect(new Policy(items).claim([damage('sword', 301), damage('staff', 301)]).payout).toBe(101);
  });

  it('assigns damages of one type to the covered items in quote order', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 8 }, { type: 'sword' }]);
    expect(policy.claim([damage('sword', 400), damage('sword', 1000)]).payout).toBe(1000);
  });

  it('pays nothing for an empty damage list', () => {
    expect(new Policy([{ type: 'sword' }]).claim([])).toEqual({ payout: 0, remainingCap: 2000 });
  });
});

describe('Policy: cap', () => {
  it('is twice the insurance sum, unaffected by blocks', () => {
    const items = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'sword', cursed: true }];
    expect(new Policy(items).claim([]).remainingCap).toBe(3500);
  });

  it('is drawn down across claims until exhausted', () => {
    const policy = new Policy([{ type: 'potion' }]);
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 500, remainingCap: 300 });
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 300, remainingCap: 0 });
    expect(policy.claim([damage('potion', 600)])).toEqual({ payout: 0, remainingCap: 0 });
  });
});

describe('Policy: invalid claims', () => {
  it.each([
    ['unknown item type', [damage('broom', 200)], /broom/],
    ['type not covered', [damage('amulet', 200)], /amulet/],
    ['more damages than covered items', [damage('sword', 200), damage('sword', 200)], /sword/],
    ['negative amount', [damage('sword', -1)], /negative/i],
  ])('rejects %s', (_name, damages, message) => {
    expect(() => new Policy([{ type: 'sword' }]).claim(damages)).toThrow(message);
  });
});
