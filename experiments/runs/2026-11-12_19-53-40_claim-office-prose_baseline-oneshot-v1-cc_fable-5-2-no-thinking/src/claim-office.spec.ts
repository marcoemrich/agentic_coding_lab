import { describe, expect, it } from 'vitest';
import { processDocument, runScenario } from './claim-office';
import { ScenarioError, parseScenario } from './scenario';

const run = (document: unknown) => runScenario(parseScenario(document));

const quote = (...types: string[]) => ({ op: 'quote', items: types.map((type) => ({ type })) });

const claim = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});

describe('runScenario', () => {
  it('returns no results for a scenario without steps', () => {
    expect(run({ customer: { yearsWithMHPCO: 0 }, steps: [] })).toEqual([]);
  });

  it('quotes the first insurance of a new customer (schema example 1)', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] },
      ],
    };

    expect(run(scenario)).toEqual([{ premium: 115 }]);
  });

  it('processes claims against an earlier quote (schema example 2)', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    };

    expect(run(scenario)).toEqual([
      { premium: 58 }, // 60 * 0.8 * 1.1 + 5 = 57.8
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('treats only the first quote as first insurance', () => {
    const steps = [quote('sword'), quote('sword'), quote('sword')];

    expect(run({ customer: { yearsWithMHPCO: 0 }, steps })).toEqual([
      { premium: 115 },
      { premium: 90 },
      { premium: 90 },
    ]);
  });

  it('uses the item details of the policy when settling a claim', () => {
    const steps = [
      { op: 'quote', items: [{ type: 'staff', material: 'oak', enchantment: 8 }] },
      { op: 'quote', items: [{ type: 'staff', material: 'dragon', enchantment: 8 }] },
      claim(0, ['staff', 600]),
      claim(1, ['staff', 600]),
    ];

    expect(run({ customer: { yearsWithMHPCO: 0 }, steps }).slice(2)).toEqual([
      { payout: 200, remainingCap: 1400 },
      { payout: 500, remainingCap: 1100 },
    ]);
  });

  it('tracks the remaining cap per policy across claims', () => {
    const steps = [
      quote('potion'),
      quote('amulet'),
      claim(0, ['potion', 700]),
      claim(1, ['amulet', 300]),
      claim(0, ['potion', 500]),
      claim(0, ['potion', 500]),
    ];

    expect(run({ customer: { yearsWithMHPCO: 0 }, steps }).slice(2)).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 1000 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('defaults missing item details to an unenchanted, uncursed item', () => {
    expect(run({ customer: { yearsWithMHPCO: 0 }, steps: [quote('sword')] })).toEqual([{ premium: 115 }]);
  });

  it.each([
    ['a step that is not a quote', [quote('sword'), claim(0, ['sword', 200]), claim(1, ['sword', 200])]],
    ['a later quote', [claim(1, ['sword', 200]), quote('sword')]],
    ['itself', [claim(0, ['sword', 200])]],
    ['a negative index', [quote('sword'), claim(-1, ['sword', 200])]],
  ])('rejects a claim whose policy refers to %s', (_, steps) => {
    expect(() => run({ customer: { yearsWithMHPCO: 0 }, steps })).toThrow(ScenarioError);
  });
});

describe('parseScenario', () => {
  const withStep = (step: unknown) => ({ customer: { yearsWithMHPCO: 0 }, steps: [step] });

  it.each<[string, unknown, string]>([
    ['a non-object document', [], 'scenario must be an object'],
    ['a missing customer', { steps: [] }, 'customer must be an object'],
    ['missing years', { customer: {}, steps: [] }, 'customer.yearsWithMHPCO must be an integer'],
    ['fractional years', { customer: { yearsWithMHPCO: 1.5 }, steps: [] }, 'customer.yearsWithMHPCO must be an integer'],
    ['missing steps', { customer: { yearsWithMHPCO: 0 } }, 'steps must be an array'],
    ['an unknown operation', withStep({ op: 'refund' }), 'steps[0].op must be "quote" or "claim"'],
    ['a quote without items', withStep({ op: 'quote' }), 'steps[0].items must be an array'],
    ['an item without type', withStep({ op: 'quote', items: [{}] }), 'steps[0].items[0].type must be a string'],
    [
      'an uninsurable item type',
      withStep(quote('broomstick')),
      'steps[0].items[0].type "broomstick" is not insurable; expected one of sword, amulet, staff, potion, rune, moonstone',
    ],
    [
      'a non-integer enchantment',
      withStep({ op: 'quote', items: [{ type: 'sword', enchantment: 'high' }] }),
      'steps[0].items[0].enchantment must be an integer',
    ],
    [
      'a non-boolean curse',
      withStep({ op: 'quote', items: [{ type: 'sword', cursed: 'yes' }] }),
      'steps[0].items[0].cursed must be a boolean',
    ],
    [
      'a non-string material',
      withStep({ op: 'quote', items: [{ type: 'sword', material: 7 }] }),
      'steps[0].items[0].material must be a string',
    ],
    ['a claim without policy', withStep({ op: 'claim' }), 'steps[0].policy must be an integer'],
    ['a claim without incident', withStep({ op: 'claim', policy: 0 }), 'steps[0].incident must be an object'],
    [
      'an incident without cause',
      withStep({ op: 'claim', policy: 0, incident: { damages: [] } }),
      'steps[0].incident.cause must be a string',
    ],
    [
      'an incident without damages',
      withStep({ op: 'claim', policy: 0, incident: { cause: 'fire' } }),
      'steps[0].incident.damages must be an array',
    ],
    [
      'a damage without item type',
      withStep({ op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ amount: 5 }] } }),
      'steps[0].incident.damages[0].itemType must be a string',
    ],
    [
      'a negative damage amount',
      withStep(claim(0, ['sword', -200])),
      'steps[0].incident.damages[0].amount must not be negative',
    ],
  ])('rejects %s', (_, document, message) => {
    expect(() => parseScenario(document)).toThrow(new ScenarioError(message));
  });
});

describe('processDocument', () => {
  it('maps a scenario document to a results document', () => {
    const input = JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [quote('sword'), claim(0, ['sword', 300])] });

    expect(JSON.parse(processDocument(input))).toEqual({
      results: [{ premium: 115 }, { payout: 200, remainingCap: 1800 }],
    });
  });

  it('rejects input that is not JSON', () => {
    expect(() => processDocument('not json')).toThrow(new ScenarioError('The scenario is not valid JSON'));
  });
});
