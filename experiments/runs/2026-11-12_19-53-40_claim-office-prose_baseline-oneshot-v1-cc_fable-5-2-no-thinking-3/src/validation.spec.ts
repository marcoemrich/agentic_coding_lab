import { describe, expect, it } from 'vitest';
import { InputError } from './types';
import { parseScenario, readScenario } from './validation';

const validScenario = () => ({
  customer: { yearsWithMHPCO: 5 },
  steps: [
    {
      op: 'quote',
      items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
    },
    {
      op: 'claim',
      policy: 0,
      incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
    },
  ],
});

describe('parseScenario', () => {
  it('accepts a scenario matching the schema', () => {
    expect(parseScenario(validScenario())).toEqual(validScenario());
  });

  it('accepts items that state only their type', () => {
    const scenario = parseScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'rune' }] }],
    });
    expect(scenario.steps[0]).toEqual({ op: 'quote', items: [{ type: 'rune' }] });
  });

  it('matches item types regardless of case and surrounding whitespace', () => {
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
    expect(scenario.steps).toEqual([
      { op: 'quote', items: [{ type: 'sword' }] },
      {
        op: 'claim',
        policy: 0,
        incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1 }] },
      },
    ]);
  });

  it.each<[string, (scenario: any) => void, string]>([
    ['a missing customer', (s) => delete s.customer, 'customer'],
    ['missing years', (s) => delete s.customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'],
    ['fractional years', (s) => (s.customer.yearsWithMHPCO = 1.5), 'customer.yearsWithMHPCO'],
    ['negative years', (s) => (s.customer.yearsWithMHPCO = -1), 'customer.yearsWithMHPCO'],
    ['missing steps', (s) => delete s.steps, 'steps'],
    ['a step that is not an object', (s) => (s.steps[0] = 'quote'), 'steps[0]'],
    ['an unknown operation', (s) => (s.steps[1].op = 'refund'), 'steps[1].op'],
    ['a quote without items', (s) => delete s.steps[0].items, 'steps[0].items'],
    ['an item without type', (s) => delete s.steps[0].items[0].type, 'steps[0].items[0].type'],
    ['an empty item type', (s) => (s.steps[0].items[0].type = ' '), 'steps[0].items[0].type'],
    [
      'a material that is not a string',
      (s) => (s.steps[0].items[0].material = 7),
      'steps[0].items[0].material',
    ],
    [
      'an enchantment that is not an integer',
      (s) => (s.steps[0].items[0].enchantment = 'high'),
      'steps[0].items[0].enchantment',
    ],
    [
      'a cursed flag that is not a boolean',
      (s) => (s.steps[0].items[0].cursed = 'yes'),
      'steps[0].items[0].cursed',
    ],
    ['a claim without policy', (s) => delete s.steps[1].policy, 'steps[1].policy'],
    ['a claim without incident', (s) => delete s.steps[1].incident, 'steps[1].incident'],
    ['an incident without cause', (s) => delete s.steps[1].incident.cause, 'steps[1].incident.cause'],
    [
      'an incident without damages',
      (s) => delete s.steps[1].incident.damages,
      'steps[1].incident.damages',
    ],
    [
      'a damage without item type',
      (s) => delete s.steps[1].incident.damages[0].itemType,
      'steps[1].incident.damages[0].itemType',
    ],
    [
      'a negative damage amount',
      (s) => (s.steps[1].incident.damages[0].amount = -5),
      'steps[1].incident.damages[0].amount',
    ],
    [
      'a fractional damage amount',
      (s) => (s.steps[1].incident.damages[0].amount = 0.5),
      'steps[1].incident.damages[0].amount',
    ],
  ])('rejects %s', (_description, corrupt, path) => {
    const scenario = validScenario();
    corrupt(scenario);
    expect(() => parseScenario(scenario)).toThrow(InputError);
    expect(() => parseScenario(scenario)).toThrow(`${path}:`);
  });

  it.each([null, [], 'scenario', 42])('rejects %j as a scenario', (document) => {
    expect(() => parseScenario(document)).toThrow(InputError);
  });
});

describe('readScenario', () => {
  it('decodes a JSON scenario', () => {
    expect(readScenario(JSON.stringify(validScenario()))).toEqual(validScenario());
  });

  it('rejects text that is not JSON', () => {
    expect(() => readScenario('{"customer":')).toThrow(InputError);
    expect(() => readScenario('')).toThrow('not valid JSON');
  });
});
