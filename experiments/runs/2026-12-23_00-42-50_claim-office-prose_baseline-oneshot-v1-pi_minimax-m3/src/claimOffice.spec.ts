import { describe, expect, it } from 'vitest';
import {
  calculatePremium,
  processScenario,
  type Item,
  type Scenario,
} from './claimOffice.js';

const noLoyalty = { yearsWithMHPCO: 0 };

function quoteItems(items: Item[], yearsWithMHPCO = 0, first = true): number {
  return calculatePremium({ yearsWithMHPCO }, items, first);
}

describe('quoting a premium', () => {
  it('uses the price list and adds the processing fee to the first contract', () => {
    expect(quoteItems([{ type: 'sword' }])).toBe(115);
    expect(quoteItems([{ type: 'amulet' }])).toBe(71);
    expect(quoteItems([{ type: 'staff' }])).toBe(93);
    expect(quoteItems([{ type: 'potion' }])).toBe(49);
  });

  it('sums the base premiums of several items', () => {
    expect(
      quoteItems([{ type: 'sword' }, { type: 'amulet' }, { type: 'staff' }]),
    ).toBe(269);
  });

  it('rounds a fractional premium up in the office favour', () => {
    expect(quoteItems([{ type: 'rune' }])).toBe(33);
    expect(quoteItems([{ type: 'moonstone' }])).toBe(33);
  });

  it('offers a block of three alike components at 60 G base premium', () => {
    expect(quoteItems([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(
      71,
    );
    expect(
      quoteItems([
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
      ]),
    ).toBe(99);
    expect(
      quoteItems([
        { type: 'rune' },
        { type: 'rune' },
        { type: 'rune' },
        { type: 'moonstone' },
        { type: 'moonstone' },
        { type: 'moonstone' },
      ]),
    ).toBe(137);
  });

  it('adds a 50 % surcharge for cursed items', () => {
    expect(quoteItems([{ type: 'sword', cursed: true }])).toBe(170);
  });

  it('adds a 30 % surcharge for highly enchanted items', () => {
    expect(quoteItems([{ type: 'sword', enchantment: 5 }])).toBe(148);
    expect(quoteItems([{ type: 'sword', enchantment: 4 }])).toBe(115);
  });

  it('applies both risk surcharges when appropriate', () => {
    expect(
      quoteItems([{ type: 'sword', enchantment: 8, cursed: true }]),
    ).toBe(220);
  });

  it('gives long-standing customers a 20 % loyalty discount', () => {
    expect(quoteItems([{ type: 'sword' }], 2)).toBe(93);
    expect(quoteItems([{ type: 'sword' }], 1)).toBe(115);
  });

  it('gives later contracts a 15 % discount instead of the initial surcharge', () => {
    expect(quoteItems([{ type: 'sword' }], 0, false)).toBe(90);
  });

  it('counts quotes, not claims, when deciding whether a contract is the first', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };

    expect(processScenario(scenario).results).toEqual([
      { premium: 115 },
      { premium: 90 },
    ]);
  });
});

describe('processing claims', () => {
  it('deducts 100 G per damage event and tracks the policy cap', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            {
              type: 'amulet',
              material: 'silver',
              enchantment: 2,
              cursed: false,
            },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'amulet', amount: 250 }],
          },
        },
      ],
    };

    expect(processScenario(scenario).results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('never pays more than the remaining cap', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 3000 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 50 }] },
        },
      ],
    };

    expect(processScenario(scenario).results).toEqual([
      { premium: 115 },
      { payout: 2000, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });

  it('reimburses highly enchanted items at 50 %', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        { op: 'quote', items: [{ type: 'sword', enchantment: 8 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };

    expect(processScenario(scenario).results[1]).toEqual({
      payout: 150,
      remainingCap: 1850,
    });
  });

  it('reimburses dragon material in full', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'dragon', enchantment: 9 }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
        },
      ],
    };

    expect(processScenario(scenario).results[1]).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });

  it('sums all damages in an event before applying the single deductible', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        {
          op: 'quote',
          items: [{ type: 'staff' }, { type: 'rune' }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'flood',
            damages: [
              { itemType: 'staff', amount: 150 },
              { itemType: 'rune', amount: 100 },
            ],
          },
        },
      ],
    };

    expect(processScenario(scenario).results[1]).toEqual({
      payout: 150,
      remainingCap: 1950,
    });
  });

  it('does not let the deductible produce a negative payout', () => {
    const scenario: Scenario = {
      customer: noLoyalty,
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 60 }] },
        },
      ],
    };

    expect(processScenario(scenario).results[1]).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });
});
