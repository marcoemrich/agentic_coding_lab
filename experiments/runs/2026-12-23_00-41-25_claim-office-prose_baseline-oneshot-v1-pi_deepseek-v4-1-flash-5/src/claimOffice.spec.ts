import { describe, expect, it } from 'vitest';
import { processScenario } from './claimOffice.js';

describe('claim office', () => {
  it('quotes a first sword policy', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
          ],
        },
      ],
    });
    // 100 * 1.1 = 110, + 5 fee = 115
    expect(result).toEqual({ results: [{ premium: 115 }] });
  });

  it('quotes amulet example and processes two claims', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'amulet', material: 'silver', enchantment: 2, cursed: false },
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
    });
    // premium: 60 * 0.8 * 1.1 = 52.8 -> ceil 53 + 5 = 58
    // cap: 600 * 2 = 1200; payouts 100, then 150
    expect(result).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('applies component block pricing and modifiers', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'sword', cursed: true, enchantment: 5 },
          ],
        },
        {
          op: 'quote',
          items: [{ type: 'moonstone', enchantment: 9 }],
        },
      ],
    });
    // First quote: (60 + 25 + 100*1.8) * 0.8 * 1.1 = 233.2 -> ceil 234 + 5 = 239
    // Second quote: 25*1.3 * 0.8 * 0.85 = 22.1 -> ceil 23 + 5 = 28
    expect(result).toEqual({
      results: [{ premium: 239 }, { premium: 28 }],
    });
  });

  it('handles high enchantment, dragon material, deductibles and caps', () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', enchantment: 8, material: 'steel' },
            { type: 'staff', material: 'dragon bone' },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [
              { itemType: 'sword', amount: 300 },
              { itemType: 'staff', amount: 400 },
            ],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'flood',
            damages: [{ itemType: 'sword', amount: 10000 }],
          },
        },
      ],
    });
    // cap: (1000 + 800) * 2 = 3600
    // claim 1 covered: 150 + 400 = 550; minus 100 = 450
    // claim 2 covered: 5000; minus 100 = 4900 capped to 3150
    expect(result).toEqual({
      results: [
        { premium: 236 },
        { payout: 450, remainingCap: 3150 },
        { payout: 3150, remainingCap: 0 },
      ],
    });
  });
});
