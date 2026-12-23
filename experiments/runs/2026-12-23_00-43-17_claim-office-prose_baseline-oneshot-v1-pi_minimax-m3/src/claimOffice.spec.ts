import { describe, expect, it } from 'vitest';
import { processScenario, quotePremium } from './claimOffice.js';
import type { Scenario } from './types.js';

function scenario(yearsWithMHPCO: number, steps: Scenario['steps']): Scenario {
  return { customer: { yearsWithMHPCO }, steps };
}

describe('quoting', () => {
  it('charges the base premium, first-insurance surcharge and fee', () => {
    expect(
      quotePremium({ yearsWithMHPCO: 0 }, [{ type: 'sword' }], true),
    ).toBe(115);
  });

  it('covers all listed main item types', () => {
    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [
          { type: 'sword' },
          { type: 'amulet' },
          { type: 'staff' },
          { type: 'potion' },
        ],
        true,
      ),
    ).toBe(313);
  });

  it('gives a special premium for a block of three alike components', () => {
    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }],
        true,
      ),
    ).toBe(71);

    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [
          { type: 'rune' },
          { type: 'rune' },
          { type: 'rune' },
          { type: 'rune' },
        ],
        true,
      ),
    ).toBe(99);
  });

  it('adds risk surcharges for cursed and highly enchanted items', () => {
    expect(
      quotePremium({ yearsWithMHPCO: 0 }, [{ type: 'sword', cursed: true }], true),
    ).toBe(170);
    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [{ type: 'staff', enchantment: 5 }],
        true,
      ),
    ).toBe(120);
    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [{ type: 'sword', cursed: true, enchantment: 5 }],
        true,
      ),
    ).toBe(220);
  });

  it('applies the loyalty discount, first contract and later contracts', () => {
    const items = [{ type: 'amulet' }];
    expect(quotePremium({ yearsWithMHPCO: 5 }, items, true)).toBe(58);
    expect(quotePremium({ yearsWithMHPCO: 5 }, items, false)).toBe(46);
    expect(quotePremium({ yearsWithMHPCO: 0 }, items, false)).toBe(56);
  });
});

describe('claims', () => {
  it('subtracts one deductible per event and tracks the cap', () => {
    const result = processScenario(
      scenario(5, [
        { op: 'quote', items: [{ type: 'amulet' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'amulet', amount: 250 }],
          },
        },
      ]),
    );

    expect(result.results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('reimburses high-enchantment damage at half and dragon damage in full', () => {
    const result = processScenario(
      scenario(0, [
        {
          op: 'quote',
          items: [
            { type: 'staff', enchantment: 8, material: 'oak' },
            { type: 'sword', enchantment: 1, material: 'dragonbone' },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'magical accident',
            damages: [
              { itemType: 'staff', amount: 500 },
              { itemType: 'sword', amount: 400 },
            ],
          },
        },
      ]),
    );

    // 250 (half of 500) + 400 (dragon) - 100 deductible.
    expect(result.results[1]).toEqual({ payout: 550, remainingCap: 3050 });
  });

  it('never pays more than twice the insurance sum across claims', () => {
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 900 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'flood', damages: [{ itemType: 'potion', amount: 900 }] },
        },
      ]),
    );

    expect(result.results[1]).toEqual({ payout: 800, remainingCap: 0 });
    expect(result.results[2]).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('pays nothing when the damage does not exceed the deductible', () => {
    const result = processScenario(
      scenario(0, [
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'scratch', damages: [{ itemType: 'potion', amount: 100 }] },
        },
      ]),
    );

    expect(result.results[1]).toEqual({ payout: 0, remainingCap: 800 });
  });
});
