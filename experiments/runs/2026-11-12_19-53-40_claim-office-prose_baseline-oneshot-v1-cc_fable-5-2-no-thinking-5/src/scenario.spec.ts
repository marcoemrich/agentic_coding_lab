import { describe, expect, it } from 'vitest';
import { InvalidScenarioError, parseScenario } from './scenario';

const quoteStep = { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] };
const claimStep = {
  op: 'claim',
  policy: 0,
  incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 200 }] },
};
const withSteps = (...steps: unknown[]) => ({ customer: { yearsWithMHPCO: 0 }, steps });

describe('parseScenario', () => {
  it('reads the customer and the steps', () => {
    expect(parseScenario({ customer: { yearsWithMHPCO: 5 }, steps: [quoteStep, claimStep] })).toEqual({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] },
        { op: 'claim', policy: 0, damages: [{ itemType: 'sword', amount: 200 }] },
      ],
    });
  });

  it('accepts a scenario without steps', () => {
    expect(parseScenario(withSteps()).steps).toEqual([]);
  });

  it('fills in the optional item fields: unknown material, no enchantment, not cursed', () => {
    const scenario = parseScenario(withSteps({ op: 'quote', items: [{ type: 'rune' }] }));
    expect(scenario.steps[0]).toEqual({
      op: 'quote',
      items: [{ type: 'rune', material: '', enchantment: 0, cursed: false }],
    });
  });

  it('does not insist on the cause of an incident', () => {
    const step = { op: 'claim', policy: 0, incident: { damages: [] } };
    expect(parseScenario(withSteps(step)).steps[0]).toEqual({ op: 'claim', policy: 0, damages: [] });
  });

  it.each([
    ['a non-object document', [], 'scenario must be an object'],
    ['null', null, 'scenario must be an object'],
    ['a missing customer', { steps: [] }, 'customer must be an object'],
    ['missing years', { customer: {}, steps: [] }, 'customer.yearsWithMHPCO must be an integer'],
    ['fractional years', { customer: { yearsWithMHPCO: 1.5 }, steps: [] }, 'customer.yearsWithMHPCO must be an integer'],
    ['missing steps', { customer: { yearsWithMHPCO: 0 } }, 'steps must be an array'],
    ['a non-object step', withSteps('quote'), 'steps[0] must be an object'],
    ['an unknown operation', withSteps(quoteStep, { op: 'refund' }), 'steps[1].op must be "quote" or "claim"'],
    ['a quote without items', withSteps({ op: 'quote' }), 'steps[0].items must be an array'],
    ['an item without type', withSteps({ op: 'quote', items: [{}] }), 'steps[0].items[0].type must be a string'],
    [
      'a non-string material',
      withSteps({ op: 'quote', items: [{ type: 'sword', material: 7 }] }),
      'steps[0].items[0].material must be a string',
    ],
    [
      'a non-integer enchantment',
      withSteps({ op: 'quote', items: [{ type: 'sword', enchantment: 'high' }] }),
      'steps[0].items[0].enchantment must be an integer',
    ],
    [
      'a non-boolean curse',
      withSteps({ op: 'quote', items: [{ type: 'sword', cursed: 'yes' }] }),
      'steps[0].items[0].cursed must be a boolean',
    ],
    ['a claim without policy', withSteps({ ...claimStep, policy: undefined }), 'steps[0].policy must be an integer'],
    ['a claim without incident', withSteps({ op: 'claim', policy: 0 }), 'steps[0].incident must be an object'],
    [
      'an incident without damages',
      withSteps({ op: 'claim', policy: 0, incident: { cause: 'fire' } }),
      'steps[0].incident.damages must be an array',
    ],
    [
      'a damage without item type',
      withSteps({ op: 'claim', policy: 0, incident: { damages: [{ amount: 1 }] } }),
      'steps[0].incident.damages[0].itemType must be a string',
    ],
    [
      'a damage without amount',
      withSteps({ op: 'claim', policy: 0, incident: { damages: [{ itemType: 'sword' }] } }),
      'steps[0].incident.damages[0].amount must be an integer',
    ],
    [
      'a negative damage amount',
      withSteps({ op: 'claim', policy: 0, incident: { damages: [{ itemType: 'sword', amount: -1 }] } }),
      'steps[0].incident.damages[0].amount must not be negative',
    ],
  ])('rejects %s', (_description, document, message) => {
    expect(() => parseScenario(document)).toThrow(new InvalidScenarioError(message));
  });
});
