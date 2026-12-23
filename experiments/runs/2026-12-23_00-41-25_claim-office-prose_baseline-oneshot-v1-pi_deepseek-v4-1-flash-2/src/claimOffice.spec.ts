import { describe, expect, it } from 'vitest';
import { runScenario } from './claimOffice.js';

describe('MHPCO claim office', () => {
  it('quotes a single first-time sword', () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] }],
    });
    expect(out.results[0]).toEqual({ premium: 115 });
  });

  it('quotes and processes sequential claims', () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    });
    expect(out.results).toEqual([
      { premium: 58 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it('applies component block pricing and risk surcharges', () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'sword', cursed: true, enchantment: 5 },
          ],
        },
      ],
    });
    // runes: 60 total; sword: 100 * 1.5 * 1.3 = 195; total 255
    // loyalty -20%, first contract +10% => 224.4; +5 fee = 229.4 => 230
    expect(out.results[0]).toEqual({ premium: 230 });
  });

  it('reimburses dragon material fully and high enchantment at half, capped', () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'dragon', enchantment: 9 },
            { type: 'amulet', enchantment: 8 },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [
              { itemType: 'sword', amount: 1000 },
              { itemType: 'amulet', amount: 500 },
            ],
          },
        },
      ],
    });
    // insurance sum 1600 => cap 3200; reimbursable 1000 + 250 = 1250 - 100 = 1150
    expect(out.results[1]).toEqual({ payout: 1150, remainingCap: 2050 });
  });
});
