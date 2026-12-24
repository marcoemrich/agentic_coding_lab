import { describe, expect, it } from 'vitest';
import { processScenario, type Item, type Step } from './office';

const premium = (items: Item[], yearsWithMHPCO = 0) =>
  processScenario({ customer: { yearsWithMHPCO }, steps: [{ op: 'quote', items }] }).results[0];

describe('quote: base premium', () => {
  it('charges only the processing fee for an empty quote', () => {
    expect(premium([])).toEqual({ premium: 5 });
  });

  // base + 10 % initial assessment + 5 G fee
  it.each([
    ['sword', 115],
    ['amulet', 71],
    ['staff', 93],
    ['potion', 49],
    ['rune', 33], // 25 + 2.5 + 5 = 32.5, rounded up
    ['moonstone', 33],
  ])('charges a single %s', (type, expected) => {
    expect(premium([{ type }])).toEqual({ premium: expected });
  });
});

const times = (n: number, type: string): Item[] => Array.from({ length: n }, () => ({ type }));

describe('quote: building blocks', () => {
  it.each([
    ['three runes form a block', times(3, 'rune'), 71],
    ['two runes are charged individually', times(2, 'rune'), 60],
    ['four runes are charged individually', times(4, 'rune'), 115],
    ['six runes are not two blocks', times(6, 'rune'), 170],
    ['mixed components are not alike', [...times(2, 'rune'), ...times(1, 'moonstone')], 88],
    ['one block per component type', [...times(3, 'rune'), ...times(3, 'moonstone')], 137],
    ['a block next to other components', [...times(3, 'rune'), ...times(1, 'moonstone')], 99],
    ['three swords are no block', times(3, 'sword'), 335],
  ])('%s', (_name, items, expected) => {
    expect(premium(items)).toEqual({ premium: expected });
  });
});

describe('quote: item surcharges', () => {
  it.each<[string, Item[], number]>([
    ['cursed item', [{ type: 'sword', cursed: true }], 165],
    ['explicitly not cursed item', [{ type: 'sword', cursed: false }], 115],
    ['enchantment 4', [{ type: 'sword', enchantment: 4 }], 115],
    ['enchantment 5', [{ type: 'sword', enchantment: 5 }], 145],
    ['cursed and enchanted', [{ type: 'sword', cursed: true, enchantment: 5 }], 195],
    ['only the affected item', [{ type: 'sword', cursed: true }, { type: 'amulet' }], 231],
    // 60 + 12.5 + 6 + 5 = 83.5
    ['a cursed rune within a block', [{ type: 'rune', cursed: true }, ...times(2, 'rune')], 84],
  ])('%s', (_name, items, expected) => {
    expect(premium(items)).toEqual({ premium: expected });
  });
});

describe('quote: policy-wide modifiers', () => {
  const sword: Item = { type: 'sword' };
  const quotes = (yearsWithMHPCO: number, ...itemLists: Item[][]) =>
    processScenario({
      customer: { yearsWithMHPCO },
      steps: itemLists.map((items) => ({ op: 'quote' as const, items })),
    }).results;

  it('grants the loyalty discount from 2 years on', () => {
    expect(quotes(1, [sword])).toEqual([{ premium: 115 }]);
    expect(quotes(2, [sword])).toEqual([{ premium: 95 }]);
  });

  it('grants the follow-up discount on every quote after the first', () => {
    expect(quotes(0, [sword], [sword], [sword])).toEqual([
      { premium: 115 },
      { premium: 100 },
      { premium: 100 },
    ]);
  });

  it('adds up all modifiers without compounding', () => {
    expect(quotes(5, [], [{ ...sword, cursed: true, enchantment: 7 }])).toEqual([
      { premium: 5 },
      { premium: 160 },
    ]);
  });
});

const quote = (...items: Item[]): Step => ({ op: 'quote', items });
const claim = (policy: number, ...damages: [string, number][]): Step => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (...steps: Step[]) =>
  processScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results;

describe('claim: reimbursement', () => {
  it.each<[string, Item, number, number]>([
    ['plain item, minus deductible', { type: 'sword' }, 500, 400],
    ['component', { type: 'rune' }, 250, 150],
    ['enchantment 7 is fully reimbursed', { type: 'sword', enchantment: 7 }, 500, 400],
    ['enchantment 8 is halved before the deductible', { type: 'sword', enchantment: 8 }, 500, 150],
    ['dragon material', { type: 'sword', material: 'dragon' }, 500, 400],
    ['dragon with enchantment 8 is halved', { type: 'sword', material: 'dragon', enchantment: 8 }, 500, 150],
    ['payout is rounded down', { type: 'sword', enchantment: 8 }, 501, 150],
    ['damage below the deductible pays nothing', { type: 'sword' }, 50, 0],
  ])('%s', (_name, item, amount, payout) => {
    const cap = item.type === 'rune' ? 500 : 2000;
    expect(run(quote(item), claim(0, [item.type, amount]))[1]).toEqual({
      payout,
      remainingCap: cap - payout,
    });
  });

  it('subtracts the deductible per damage', () => {
    expect(run(quote(...times(2, 'sword')), claim(0, ['sword', 300], ['sword', 400]))[1]).toEqual({
      payout: 500,
      remainingCap: 3500,
    });
  });

  it('does not let a small damage reduce the reimbursement of another', () => {
    const steps = [quote(...times(2, 'sword')), claim(0, ['sword', 300], ['sword', 10])];
    expect(run(...steps)[1]).toMatchObject({ payout: 200 });
  });

  it('rounds only the total, not the single reimbursements', () => {
    const item = { type: 'sword', enchantment: 8 };
    expect(run(quote(item, item), claim(0, ['sword', 301], ['sword', 301]))[1]).toMatchObject({
      payout: 101,
    });
  });

  it('assigns damages to items of the same type in quote order', () => {
    const steps = [
      quote({ type: 'sword', enchantment: 8 }, { type: 'sword' }),
      claim(0, ['sword', 1000], ['sword', 400]),
    ];
    expect(run(...steps)[1]).toMatchObject({ payout: 700 });
  });
});

describe('claim: policy cap', () => {
  it('uses unmodified insurance values', () => {
    expect(run(quote(...times(3, 'rune'), { type: 'staff', cursed: true }), claim(0))[1]).toEqual({
      payout: 0,
      remainingCap: 3100,
    });
  });

  it('is depleted over several claims', () => {
    const steps = [
      quote({ type: 'amulet' }),
      claim(0, ['amulet', 900]),
      claim(0, ['amulet', 900]),
      claim(0, ['amulet', 900]),
    ];
    expect(run(...steps).slice(1)).toEqual([
      { payout: 800, remainingCap: 400 },
      { payout: 400, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('is separate per policy, addressed by step index', () => {
    const steps = [
      quote({ type: 'potion' }),
      claim(0, ['potion', 5000]),
      quote({ type: 'potion' }),
      claim(2, ['potion', 200]),
    ];
    expect(run(...steps)).toEqual([
      { premium: 49 },
      { payout: 800, remainingCap: 0 },
      { premium: 43 },
      { payout: 100, remainingCap: 700 },
    ]);
  });
});

describe('invalid input', () => {
  const sword: Item = { type: 'sword' };

  it.each<[string, Step[], RegExp]>([
    ['unknown item type in a quote', [quote({ type: 'broom' })], /unknown item type.*broom/i],
    ['unknown item type in a claim', [quote(sword), claim(0, ['broom', 200])], /unknown item type.*broom/i],
    ['item type not covered', [quote(sword), claim(0, ['amulet', 200])], /not covered.*amulet/i],
    ['more damages than items', [quote(sword), claim(0, ['sword', 200], ['sword', 200])], /not covered.*sword/i],
    ['negative amount', [quote(sword), claim(0, ['sword', -1])], /amount/i],
    ['claim against a missing policy', [quote(sword), claim(1, ['sword', 200])], /policy/i],
    ['claim against a claim step', [quote(sword), claim(0), claim(1)], /policy/i],
    ['unknown operation', [{ op: 'refund' } as unknown as Step], /unknown operation.*refund/i],
  ])('rejects %s', (_name, steps, message) => {
    expect(() => run(...steps)).toThrow(message);
  });

  it('accepts a damage amount of zero', () => {
    expect(run(quote(sword), claim(0, ['sword', 0]))[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });
});
