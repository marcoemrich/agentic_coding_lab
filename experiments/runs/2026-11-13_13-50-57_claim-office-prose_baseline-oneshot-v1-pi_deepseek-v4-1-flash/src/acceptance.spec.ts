import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario';
import type { Item, Scenario, Step } from './types';

/**
 * Acceptance scenarios for the MHPCO kata. These mirror the published
 * verification suite: each case pins one rule or a stack of them so a
 * regression points at the rule that broke.
 */

interface Case {
  name: string;
  years: number;
  steps: Step[];
  expected: unknown[];
}

const item = (type: string, extra: Partial<Item> = {}): Item => ({ type, ...extra });

const quoteStep = (items: Item[]): Step => ({ op: 'quote', items });

const claimStep = (
  policy: number,
  damages: Array<{ itemType: string; amount: number }>,
): Step => ({ op: 'claim', policy, incident: { cause: 'test', damages } });

const CASES: Case[] = [
  {
    name: 'block of exactly three components',
    years: 0,
    steps: [quoteStep([item('rune'), item('rune'), item('rune')])],
    expected: [{ premium: 71 }],
  },
  {
    name: 'four components get no block premium',
    years: 0,
    steps: [quoteStep([item('rune'), item('rune'), item('rune'), item('rune')])],
    expected: [{ premium: 115 }],
  },
  {
    name: 'alike means same type, not same family',
    years: 0,
    steps: [quoteStep([item('rune'), item('rune'), item('moonstone')])],
    expected: [{ premium: 88 }],
  },
  {
    name: 'deductible applies per damaged item',
    years: 0,
    steps: [
      quoteStep([item('sword', { material: 'steel', enchantment: 3 }), item('amulet', { material: 'silver', enchantment: 2 })]),
      claimStep(0, [
        { itemType: 'sword', amount: 500 },
        { itemType: 'amulet', amount: 300 },
      ]),
    ],
    expected: [{ premium: 181 }, { payout: 600, remainingCap: 2600 }],
  },
  {
    name: 'high-enchantment clause halves the damage',
    years: 0,
    steps: [
      quoteStep([item('sword', { material: 'steel', enchantment: 9 })]),
      claimStep(0, [{ itemType: 'sword', amount: 1000 }]),
    ],
    expected: [{ premium: 145 }, { payout: 400, remainingCap: 1600 }],
  },
  {
    name: 'dragon material is reimbursed in full',
    years: 0,
    steps: [
      quoteStep([item('sword', { material: 'dragon', enchantment: 3 })]),
      claimStep(0, [{ itemType: 'sword', amount: 800 }]),
    ],
    expected: [{ premium: 115 }, { payout: 700, remainingCap: 1300 }],
  },
  {
    name: 'high-enchantment clause wins over dragon material',
    years: 0,
    steps: [
      quoteStep([item('sword', { material: 'dragon', enchantment: 9 })]),
      claimStep(0, [{ itemType: 'sword', amount: 1000 }]),
    ],
    expected: [{ premium: 145 }, { payout: 400, remainingCap: 1600 }],
  },
  {
    name: 'newcomer with a cursed sword',
    years: 0,
    steps: [quoteStep([item('sword', { material: 'steel', enchantment: 3, cursed: true })])],
    expected: [{ premium: 165 }],
  },
  {
    name: 'long-standing customer on a follow-up contract',
    years: 3,
    steps: [
      quoteStep([item('potion', { material: 'glass', enchantment: 0 })]),
      quoteStep([item('sword', { material: 'steel', enchantment: 7, cursed: true })]),
    ],
    expected: [{ premium: 41 }, { premium: 160 }],
  },
  {
    name: 'cap exhaustion across successive claims',
    years: 0,
    steps: [
      quoteStep([item('sword', { material: 'steel', enchantment: 3 })]),
      claimStep(0, [{ itemType: 'sword', amount: 1500 }]),
      claimStep(0, [{ itemType: 'sword', amount: 1500 }]),
    ],
    expected: [
      { premium: 115 },
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ],
  },
  {
    name: 'two items of the same type',
    years: 0,
    steps: [
      quoteStep([
        item('sword', { material: 'steel', enchantment: 3 }),
        item('sword', { material: 'steel', enchantment: 3 }),
      ]),
      claimStep(0, [
        { itemType: 'sword', amount: 1500 },
        { itemType: 'sword', amount: 800 },
      ]),
    ],
    expected: [{ premium: 225 }, { payout: 2100, remainingCap: 1900 }],
  },
  {
    name: 'warrior garras: two policies, mixed clauses',
    years: 5,
    steps: [
      quoteStep([
        item('sword', { material: 'steel', enchantment: 5, cursed: true }),
        item('amulet', { material: 'silver', enchantment: 2 }),
        item('potion', { material: 'glass', enchantment: 0 }),
      ]),
      quoteStep([item('staff', { material: 'dragon', enchantment: 7 })]),
      claimStep(0, [
        { itemType: 'sword', amount: 1500 },
        { itemType: 'amulet', amount: 400 },
      ]),
      claimStep(1, [{ itemType: 'staff', amount: 500 }]),
    ],
    expected: [
      { premium: 265 },
      { premium: 89 },
      { payout: 1700, remainingCap: 2300 },
      { payout: 400, remainingCap: 1200 },
    ],
  },
  {
    name: 'magus velorin: blocks inside a mixed policy',
    years: 1,
    steps: [
      quoteStep([
        item('staff', { material: 'oak', enchantment: 5 }),
        item('amulet', { material: 'silver', enchantment: 6 }),
        item('rune'),
        item('rune'),
        item('rune'),
      ]),
      quoteStep([
        item('rune'),
        item('rune'),
        item('rune'),
        item('rune'),
        item('rune'),
        item('rune'),
        item('rune'),
      ]),
      claimStep(0, [{ itemType: 'staff', amount: 200 }]),
      claimStep(0, [{ itemType: 'amulet', amount: 300 }]),
    ],
    expected: [
      { premium: 267 },
      { premium: 172 },
      { payout: 100, remainingCap: 4200 },
      { payout: 200, remainingCap: 4000 },
    ],
  },
  {
    name: 'family steinheim: three swords and an amulet',
    years: 0,
    steps: [
      quoteStep([
        item('sword', { material: 'steel', enchantment: 3 }),
        item('sword', { material: 'steel', enchantment: 3 }),
        item('sword', { material: 'steel', enchantment: 3 }),
        item('amulet', { material: 'silver', enchantment: 0 }),
      ]),
      claimStep(0, [
        { itemType: 'sword', amount: 1200 },
        { itemType: 'sword', amount: 800 },
      ]),
    ],
    expected: [{ premium: 401 }, { payout: 1800, remainingCap: 5400 }],
  },
  {
    name: 'unlucky tordan: repeated claims against one policy',
    years: 4,
    steps: [
      quoteStep([
        item('sword', { material: 'steel', enchantment: 3 }),
        item('potion', { material: 'glass', enchantment: 0 }),
      ]),
      claimStep(0, [{ itemType: 'sword', amount: 800 }]),
      claimStep(0, [{ itemType: 'potion', amount: 300 }]),
      claimStep(0, [{ itemType: 'sword', amount: 1500 }]),
      claimStep(0, [{ itemType: 'sword', amount: 1000 }]),
    ],
    expected: [
      { premium: 131 },
      { payout: 700, remainingCap: 2100 },
      { payout: 200, remainingCap: 1900 },
      { payout: 1400, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
    ],
  },
];

describe('acceptance scenarios', () => {
  it.each(CASES)('$name', ({ years, steps, expected }) => {
    const scenario: Scenario = { customer: { yearsWithMHPCO: years }, steps };
    expect(runScenario(scenario).results).toEqual(expected);
  });
});
