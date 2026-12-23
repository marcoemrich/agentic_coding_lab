import { describe, expect, it } from 'vitest';
import { processScenario } from './office';

describe('quote', () => {
  it('quotes a basic first sword', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(result.results[0]).toEqual({ premium: 115 });
  });

  it('applies component block pricing and surcharges', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'rune', enchantment: 5, cursed: true },
            { type: 'rune' },
            { type: 'rune' },
          ],
        },
      ],
    });
    // block premium 60 split across 3 runes: 20 each
    // 20 * 1.5 * 1.3 + 20 + 20 = 79
    // * 0.8 * 1.1 = 69.52 + 5 = 74.52 -> 75
    expect(result.results[0]).toEqual({ premium: 75 });
  });

  it('applies subsequent contract discount', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    });
    expect(result.results).toEqual([{ premium: 115 }, { premium: 90 }]);
  });
});

describe('claims', () => {
  it('deducts 100 and tracks cap', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', enchantment: 2 }] },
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
      ],
    });
    expect(result.results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('handles enchantment and dragon materials', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'staff', enchantment: 8 },
            { type: 'sword', material: 'dragon' },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'dragon fire',
            damages: [
              { itemType: 'staff', amount: 300 },
              { itemType: 'sword', amount: 400 },
            ],
          },
        },
      ],
    });
    expect(result.results[1]).toEqual({ payout: 450, remainingCap: 3150 });
  });

  it('caps payout at twice the insurance sum', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'explosion',
            damages: [{ itemType: 'potion', amount: 5000 }],
          },
        },
      ],
    });
    expect(result.results[1]).toEqual({ payout: 800, remainingCap: 0 });
  });
});
