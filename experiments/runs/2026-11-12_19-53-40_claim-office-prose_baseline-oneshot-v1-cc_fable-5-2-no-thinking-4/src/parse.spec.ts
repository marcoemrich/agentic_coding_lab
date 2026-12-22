import { describe, expect, it } from 'vitest';
import { parseScenario } from './parse';

const quoteOf = (item: unknown) => ({
  customer: { yearsWithMHPCO: 0 },
  steps: [{ op: 'quote', items: [item] }],
});

const claimOf = (claim: object) => ({
  customer: { yearsWithMHPCO: 0 },
  steps: [{ op: 'claim', policy: 0, incident: { cause: 'fire', damages: [] }, ...claim }],
});

describe('parseScenario', () => {
  it('reads a quote step', () => {
    const scenario = parseScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }],
        },
      ],
    });
    expect(scenario).toEqual({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }],
        },
      ],
    });
  });

  it('reads a claim step', () => {
    const step = {
      op: 'claim',
      policy: 0,
      incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
    };
    expect(parseScenario({ customer: { yearsWithMHPCO: 0 }, steps: [step] }).steps).toEqual([step]);
  });

  it('defaults the optional item fields', () => {
    expect(parseScenario(quoteOf({ type: 'sword' })).steps[0]).toEqual({
      op: 'quote',
      items: [{ type: 'sword', material: '', enchantment: 0, cursed: false }],
    });
  });

  it('treats null like an absent optional field', () => {
    const item = { type: 'sword', material: null, enchantment: null, cursed: null };
    expect(parseScenario(quoteOf(item)).steps[0]).toEqual({
      op: 'quote',
      items: [{ type: 'sword', material: '', enchantment: 0, cursed: false }],
    });
  });

  it('normalizes the spelling of item types', () => {
    const scenario = parseScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: ' Sword ' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'SWORD', amount: 1 }] },
        },
      ],
    });
    expect(scenario.steps).toMatchObject([
      { items: [{ type: 'sword' }] },
      { incident: { damages: [{ itemType: 'sword' }] } },
    ]);
  });

  it('ignores unknown fields', () => {
    const scenario = parseScenario({
      customer: { yearsWithMHPCO: 0, name: 'Gandalf' },
      steps: [],
      note: 'urgent',
    });
    expect(scenario).toEqual({ customer: { yearsWithMHPCO: 0 }, steps: [] });
  });

  it.each([
    ['a non-object scenario', [], 'scenario: expected an object'],
    ['a null scenario', null, 'scenario: expected an object'],
    ['a missing customer', { steps: [] }, 'customer: expected an object'],
    ['missing years', { customer: {}, steps: [] }, 'customer.yearsWithMHPCO: expected an integer'],
    [
      'fractional years',
      { customer: { yearsWithMHPCO: 1.5 }, steps: [] },
      'customer.yearsWithMHPCO: expected an integer',
    ],
    ['missing steps', { customer: { yearsWithMHPCO: 0 } }, 'steps: expected an array'],
    [
      'a non-object step',
      { customer: { yearsWithMHPCO: 0 }, steps: ['quote'] },
      'steps[0]: expected an object',
    ],
    [
      'an unknown operation',
      { customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'refund' }] },
      'steps[0].op: expected "quote" or "claim"',
    ],
    [
      'a quote without items',
      { customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote' }] },
      'steps[0].items: expected an array',
    ],
    ['an item without type', quoteOf({}), 'steps[0].items[0].type: expected a string'],
    ['an empty item type', quoteOf({ type: ' ' }), 'steps[0].items[0].type: expected a non-empty item type'],
    [
      'a non-string material',
      quoteOf({ type: 'sword', material: 7 }),
      'steps[0].items[0].material: expected a string',
    ],
    [
      'a non-integer enchantment',
      quoteOf({ type: 'sword', enchantment: 'high' }),
      'steps[0].items[0].enchantment: expected an integer',
    ],
    [
      'a non-boolean cursed flag',
      quoteOf({ type: 'sword', cursed: 'yes' }),
      'steps[0].items[0].cursed: expected a boolean',
    ],
    ['a non-integer policy', claimOf({ policy: '0' }), 'steps[0].policy: expected an integer'],
    ['a missing incident', claimOf({ incident: undefined }), 'steps[0].incident: expected an object'],
    [
      'a missing cause',
      claimOf({ incident: { damages: [] } }),
      'steps[0].incident.cause: expected a string',
    ],
    [
      'missing damages',
      claimOf({ incident: { cause: 'fire' } }),
      'steps[0].incident.damages: expected an array',
    ],
    [
      'a damage without item type',
      claimOf({ incident: { cause: 'fire', damages: [{ amount: 1 }] } }),
      'steps[0].incident.damages[0].itemType: expected a string',
    ],
    [
      'a damage without amount',
      claimOf({ incident: { cause: 'fire', damages: [{ itemType: 'sword' }] } }),
      'steps[0].incident.damages[0].amount: expected an integer',
    ],
    [
      'a negative damage amount',
      claimOf({ incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -1 }] } }),
      'steps[0].incident.damages[0].amount: expected a non-negative amount',
    ],
  ])('rejects %s', (_, input, message) => {
    expect(() => parseScenario(input)).toThrow(message);
  });
});
