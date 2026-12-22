import { describe, expect, it } from 'vitest';
import { InputError, parseScenario } from './parse';

const scenario = (steps: unknown, customer: unknown = { yearsWithMHPCO: 1 }) => ({ customer, steps });
const claimWith = (overrides: object) => ({
  op: 'claim',
  policy: 0,
  incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 10 }] },
  ...overrides,
});

describe('parseScenario', () => {
  it('parses quote and claim steps', () => {
    const input = scenario([
      { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }] },
      claimWith({}),
    ]);
    expect(parseScenario(input)).toEqual(input);
  });

  it('accepts items that only state their type', () => {
    const parsed = parseScenario(scenario([{ op: 'quote', items: [{ type: 'rune' }] }]));
    expect(parsed.steps[0]).toMatchObject({ op: 'quote', items: [{ type: 'rune' }] });
  });

  it.each([
    ['a non-object document', [], 'scenario: expected an object'],
    ['a missing customer', { steps: [] }, 'customer: expected an object'],
    ['missing years', scenario([], {}), 'customer.yearsWithMHPCO: expected an integer'],
    ['fractional years', scenario([], { yearsWithMHPCO: 1.5 }), 'customer.yearsWithMHPCO: expected an integer'],
    ['missing steps', { customer: { yearsWithMHPCO: 1 } }, 'steps: expected an array'],
    ['an unknown op', scenario([{ op: 'refund' }]), 'steps[0].op: expected "quote" or "claim"'],
    ['a quote without items', scenario([{ op: 'quote' }]), 'steps[0].items: expected an array'],
    ['an item without type', scenario([{ op: 'quote', items: [{}] }]), 'steps[0].items[0].type: expected a string'],
    [
      'a non-boolean cursed flag',
      scenario([{ op: 'quote', items: [{ type: 'sword', cursed: 'yes' }] }]),
      'steps[0].items[0].cursed: expected a boolean',
    ],
    [
      'a non-integer enchantment',
      scenario([{ op: 'quote', items: [{ type: 'sword', enchantment: '5' }] }]),
      'steps[0].items[0].enchantment: expected an integer',
    ],
    [
      'a non-string material',
      scenario([{ op: 'quote', items: [{ type: 'sword', material: 7 }] }]),
      'steps[0].items[0].material: expected a string',
    ],
    ['a claim without policy', scenario([claimWith({ policy: undefined })]), 'steps[0].policy: expected an integer'],
    ['a claim without incident', scenario([claimWith({ incident: undefined })]), 'steps[0].incident: expected an object'],
    [
      'an incident without cause',
      scenario([claimWith({ incident: { damages: [] } })]),
      'steps[0].incident.cause: expected a string',
    ],
    [
      'an incident without damages',
      scenario([claimWith({ incident: { cause: 'fire' } })]),
      'steps[0].incident.damages: expected an array',
    ],
    [
      'a damage without item type',
      scenario([claimWith({ incident: { cause: 'fire', damages: [{ amount: 1 }] } })]),
      'steps[0].incident.damages[0].itemType: expected a string',
    ],
    [
      'a negative damage amount',
      scenario([claimWith({ incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -1 }] } })]),
      'steps[0].incident.damages[0].amount: expected a non-negative amount',
    ],
  ])('rejects %s', (_, input, message) => {
    expect(() => parseScenario(input)).toThrow(InputError);
    expect(() => parseScenario(input)).toThrow(message);
  });
});
