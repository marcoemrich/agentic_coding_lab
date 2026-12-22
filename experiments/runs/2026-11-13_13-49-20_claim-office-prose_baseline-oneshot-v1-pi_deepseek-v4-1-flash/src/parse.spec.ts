import { describe, expect, it } from 'vitest';
import { parseScenario } from './parse';

describe('parseScenario', () => {
  it('accepts the minimal scenario', () => {
    expect(parseScenario({ customer: { yearsWithMHPCO: 0 }, steps: [] })).toEqual({
      customer: { yearsWithMHPCO: 0 },
      steps: [],
    });
  });

  it('keeps the optional item fields when present', () => {
    const parsed = parseScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'dragon', enchantment: 9, cursed: true }],
        },
      ],
    });
    expect(parsed.steps[0]).toEqual({
      op: 'quote',
      items: [{ type: 'sword', material: 'dragon', enchantment: 9, cursed: true }],
    });
  });

  it('parses a claim step', () => {
    const parsed = parseScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] },
        },
      ],
    });
    expect(parsed.steps[1]).toEqual({
      op: 'claim',
      policy: 0,
      incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 300 }] },
    });
  });

  it.each([
    ['a non-object scenario', []],
    ['a missing customer', { steps: [] }],
    ['a missing steps array', { customer: { yearsWithMHPCO: 0 } }],
    ['a non-integer yearsWithMHPCO', { customer: { yearsWithMHPCO: 1.5 }, steps: [] }],
    ['an unknown op', { customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'refund' }] }],
    [
      'an item without a type',
      { customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{}] }] },
    ],
    [
      'a non-boolean cursed flag',
      {
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', cursed: 'yes' }] }],
      },
    ],
    [
      'a negative damage amount',
      {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -200 }] },
          },
        ],
      },
    ],
  ])('rejects %s', (_label, input) => {
    expect(() => parseScenario(input)).toThrow();
  });
});
