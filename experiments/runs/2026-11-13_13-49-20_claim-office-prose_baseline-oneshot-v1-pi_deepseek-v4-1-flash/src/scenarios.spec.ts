// End-to-end scenarios covering the ambiguous points of the MHPCO regulations.
// Each case is a full stdin document and the results document it must produce.

import { describe, expect, it } from 'vitest';
import { run } from './run';
import type { Scenario, ScenarioResult } from './types';

interface Case {
  readonly name: string;
  readonly scenario: Scenario;
  readonly expected: ScenarioResult;
}

const cases: Case[] = [
  {
    name: 'a block is exactly three alike components',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }],
        },
      ],
    },
    expected: { results: [{ premium: 71 }] },
  },
  {
    name: 'four alike components get no block discount',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }],
        },
      ],
    },
    expected: { results: [{ premium: 115 }] },
  },
  {
    name: 'different component types do not form a block together',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }],
        },
      ],
    },
    expected: { results: [{ premium: 88 }] },
  },
  {
    name: 'the deductible applies per damage entry',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3 },
            { type: 'amulet', material: 'silver', enchantment: 2 },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'dragon attack',
            damages: [
              { itemType: 'sword', amount: 500 },
              { itemType: 'amulet', amount: 300 },
            ],
          },
        },
      ],
    },
    expected: { results: [{ premium: 181 }, { payout: 600, remainingCap: 2600 }] },
  },
  {
    name: 'the high-enchantment clause wins over the dragon clause',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'dragon', enchantment: 9 }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'sword', amount: 1000 }] },
        },
      ],
    },
    expected: { results: [{ premium: 145 }, { payout: 400, remainingCap: 1600 }] },
  },
  {
    name: 'a follow-up quote keeps the initial assessment surcharge',
    scenario: {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: 'quote', items: [{ type: 'potion', material: 'glass', enchantment: 0 }] },
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 7, cursed: true }],
        },
      ],
    },
    expected: { results: [{ premium: 41 }, { premium: 160 }] },
  },
  {
    name: 'each damage entry of the same type is its own event',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3 },
            { type: 'sword', material: 'steel', enchantment: 3 },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'dragon attack',
            damages: [
              { itemType: 'sword', amount: 1500 },
              { itemType: 'sword', amount: 800 },
            ],
          },
        },
      ],
    },
    expected: { results: [{ premium: 225 }, { payout: 2100, remainingCap: 1900 }] },
  },
  {
    name: 'a claim beyond the remaining cap is cut down to it',
    scenario: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fall', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'second fall', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ],
    },
  },
  {
    name: 'a mixed policy with a component block and a follow-up quote',
    scenario: {
      customer: { yearsWithMHPCO: 1 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'staff', material: 'oak', enchantment: 5 },
            { type: 'amulet', material: 'silver', enchantment: 6 },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
          ],
        },
        {
          op: 'quote',
          items: [
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'library cat', damages: [{ itemType: 'staff', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell backfire', damages: [{ itemType: 'amulet', amount: 300 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 267 },
        { premium: 172 },
        { payout: 100, remainingCap: 4200 },
        { payout: 200, remainingCap: 4000 },
      ],
    },
  },
  {
    name: 'many successive claims drain the cap to zero',
    scenario: {
      customer: { yearsWithMHPCO: 4 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3 },
            { type: 'potion', material: 'glass', enchantment: 0 },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'stumble', damages: [{ itemType: 'sword', amount: 800 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spilled potion', damages: [{ itemType: 'potion', amount: 300 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'another fall', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'yet another fall',
            damages: [{ itemType: 'sword', amount: 1000 }],
          },
        },
      ],
    },
    expected: {
      results: [
        { premium: 131 },
        { payout: 700, remainingCap: 2100 },
        { payout: 200, remainingCap: 1900 },
        { payout: 1400, remainingCap: 500 },
        { payout: 500, remainingCap: 0 },
      ],
    },
  },
];

describe('scenarios', () => {
  it.each(cases)('$name', ({ scenario, expected }) => {
    expect(JSON.parse(run(JSON.stringify(scenario)))).toEqual(expected);
  });
});
