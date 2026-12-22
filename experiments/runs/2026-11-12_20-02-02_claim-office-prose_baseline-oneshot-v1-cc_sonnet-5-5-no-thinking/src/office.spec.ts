import { describe, it, expect } from 'vitest';
import { run, quotePremium } from './office';

describe('quote', () => {
  it('first sword for new customer', () => {
    // 100 * 1.1 = 110 + 5
    expect(quotePremium([{ type: 'sword' }], 0, 0)).toBe(115);
  });
  it('bundles three alike components', () => {
    expect(quotePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }], 2, 1)).toBe(46);
  });
  it('adds risk surcharges', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, enchantment: 5 }], 0, 1)).toBe(Math.ceil(180 * 0.85) + 5);
  });
});

describe('claim', () => {
  it('applies deductible and cap', () => {
    const r = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'amulet', amount: 2000 }] } },
      ],
    });
    expect(r[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(r[2]).toEqual({ payout: 1100, remainingCap: 0 });
  });
  it('halves high enchantment, full for dragon', () => {
    const r = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', enchantment: 8 }, { type: 'staff', material: 'dragon' }] },
        { op: 'claim', policy: 0, incident: { cause: 'c', damages: [{ itemType: 'sword', amount: 500 }, { itemType: 'staff', amount: 300 }] } },
      ],
    });
    expect(r[1]).toEqual({ payout: 450, remainingCap: 3150 });
  });
});
