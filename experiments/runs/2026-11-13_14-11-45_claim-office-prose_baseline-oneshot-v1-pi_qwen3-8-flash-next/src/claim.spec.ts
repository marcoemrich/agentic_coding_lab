import { describe, expect, it } from 'vitest';
import {
  createPolicy,
  processClaim,
  runScenario,
  type Customer,
  type Damage,
  type Item,
} from './claim-office.js';

const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };

const sword = (over: Partial<Item> = {}): Item => ({
  type: 'sword',
  material: 'steel',
  enchantment: 0,
  cursed: false,
  ...over,
});

const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });

describe('processClaim', () => {
  it('applies the 100 G deductible per damage event', () => {
    const policy = createPolicy([sword()]);
    // 400 - 100 = 300; cap 2000 - 300 = 1700
    expect(processClaim(policy, { cause: 'fire', damages: [damage('sword', 400)] })).toEqual({
      payout: 300,
      remainingCap: 1700,
    });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const policy = createPolicy([sword()]);
    expect(processClaim(policy, { cause: 'sparks', damages: [damage('sword', 90)] })).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it('pays nothing when the damage equals the deductible exactly', () => {
    const policy = createPolicy([sword()]);
    expect(processClaim(policy, { cause: 'sparks', damages: [damage('sword', 100)] })).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it('charges the deductible only once per incident with several damages', () => {
    const policy = createPolicy([sword(), { type: 'amulet' }]);
    // (300 + 250) - 100 = 450; cap 3200 - 450 = 2750
    expect(
      processClaim(policy, {
        cause: 'fire',
        damages: [damage('sword', 300), damage('amulet', 250)],
      }),
    ).toEqual({ payout: 450, remainingCap: 2750 });
  });

  it('reimburses damage to enchantment level 8 items at 50 %', () => {
    const policy = createPolicy([sword({ enchantment: 8 })]);
    // floor(400 * 0.5) - 100 = 100
    expect(processClaim(policy, { cause: 'shatter', damages: [damage('sword', 400)] })).toEqual({
      payout: 100,
      remainingCap: 1900,
    });
  });

  it('reimburses damage to enchantment level 7 items fully', () => {
    const policy = createPolicy([sword({ enchantment: 7 })]);
    // 400 - 100 = 300
    expect(processClaim(policy, { cause: 'shatter', damages: [damage('sword', 400)] })).toEqual({
      payout: 300,
      remainingCap: 1700,
    });
  });

  it('floors fractional 50 % reimbursements in the MHPCO favor', () => {
    const policy = createPolicy([sword({ enchantment: 8 })]);
    // floor(101 * 0.5) = 50; 50 - 100 -> 0
    expect(processClaim(policy, { cause: 'scorch', damages: [damage('sword', 101)] })).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it('applies the 50 % rate to each damage line of a high-enchantment item', () => {
    const policy = createPolicy([sword({ enchantment: 9 })]);
    // (200 + 200) - 100 = 300
    expect(
      processClaim(policy, {
        cause: 'mishap',
        damages: [damage('sword', 400), damage('sword', 400)],
      }),
    ).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it('fully reimburses damage to dragon material items', () => {
    const policy = createPolicy([sword({ material: 'dragon' })]);
    // 300 - 100 = 200
    expect(processClaim(policy, { cause: 'theft', damages: [damage('sword', 300)] })).toEqual({
      payout: 200,
      remainingCap: 1800,
    });
  });

  it('fully reimburses dragon material even at high enchantment levels', () => {
    const policy = createPolicy([sword({ material: 'dragon', enchantment: 9 })]);
    // 300 - 100 = 200
    expect(processClaim(policy, { cause: 'theft', damages: [damage('sword', 300)] })).toEqual({
      payout: 200,
      remainingCap: 1800,
    });
  });

  it('decrements the policy cap with each payout', () => {
    const policy = createPolicy([{ type: 'potion' }]); // cap 800
    expect(processClaim(policy, { cause: 'spill', damages: [damage('potion', 500)] })).toEqual({
      payout: 400,
      remainingCap: 400,
    });
    expect(processClaim(policy, { cause: 'spill', damages: [damage('potion', 500)] })).toEqual({
      payout: 400,
      remainingCap: 0,
    });
    expect(processClaim(policy, { cause: 'spill', damages: [damage('potion', 500)] })).toEqual({
      payout: 0,
      remainingCap: 0,
    });
  });

  it('caps the payout at the remaining cap before the deductible is wasted', () => {
    const policy = createPolicy([{ type: 'potion' }]); // cap 800
    processClaim(policy, { cause: 'spill', damages: [damage('potion', 500)] }); // cap 400
    // 900 - 100 = 800 but only 400 remain
    expect(processClaim(policy, { cause: 'spill', damages: [damage('potion', 900)] })).toEqual({
      payout: 400,
      remainingCap: 0,
    });
  });
});

describe('runScenario (claims)', () => {
  it('processes a quote followed by two claims against the same policy', () => {
    const results = runScenario(
      { yearsWithMHPCO: 5 },
      [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage('amulet', 200)] } },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [damage('amulet', 250)] },
        },
      ],
    );
    // premium: 60 * 1.10 * 0.80 + 5 = 57.8 -> 58
    // claim 1: 200 - 100 = 100; cap 1200 - 100 = 1100
    // claim 2: 250 - 100 = 150; cap 1100 - 150 = 950
    expect(results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('resolves a claim to the quote step index, not the quote ordinal', () => {
    const results = runScenario(NEW_CUSTOMER, [
      { op: 'quote', items: [sword()] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage('sword', 400)] } },
      { op: 'quote', items: [{ type: 'potion' }] },
      { op: 'claim', policy: 2, incident: { cause: 'spill', damages: [damage('potion', 250)] } },
    ]);
    expect(results).toEqual([
      { premium: 115 },
      { payout: 300, remainingCap: 1700 },
      { premium: 39 },
      { payout: 150, remainingCap: 650 },
    ]);
  });

  it('keeps separate policies capped independently', () => {
    const results = runScenario(NEW_CUSTOMER, [
      { op: 'quote', items: [{ type: 'potion' }] }, // cap 800
      { op: 'quote', items: [{ type: 'potion' }] }, // cap 800
      { op: 'claim', policy: 0, incident: { cause: 'spill', damages: [damage('potion', 900)] } },
      { op: 'claim', policy: 1, incident: { cause: 'spill', damages: [damage('potion', 900)] } },
    ]);
    expect(results).toEqual([
      { premium: 49 },
      { premium: 39 },
      { payout: 800, remainingCap: 0 },
      { payout: 800, remainingCap: 0 },
    ]);
  });

  it('throws on a claim that references an unknown policy', () => {
    expect(() =>
      runScenario(NEW_CUSTOMER, [
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [damage('sword', 100)] },
        },
      ]),
    ).toThrow();
  });
});
