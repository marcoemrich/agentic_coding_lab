import { describe, expect, it } from 'vitest';
import { run } from './office.js';

const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };

describe('quote', () => {
  it('first sword, new customer: 100*1.1 + 5', () => {
    const r = run({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [sword] }] });
    expect(r.results[0]).toEqual({ premium: 115 });
  });
  it('bundles three alike components', () => {
    const items = ['rune', 'rune', 'rune'].map((type) => ({ type }));
    const r = run({ customer: { yearsWithMHPCO: 2 }, steps: [{ op: 'quote', items }] });
    expect(r.results[0]).toEqual({ premium: Math.ceil(60 * 0.8 * 1.1) + 5 });
  });
  it('second contract gets discount', () => {
    const q = { op: 'quote' as const, items: [sword] };
    const r = run({ customer: { yearsWithMHPCO: 0 }, steps: [q, q] });
    expect(r.results[1]).toEqual({ premium: 90 });
  });
});

describe('claim', () => {
  it('applies deductible and cap', () => {
    const r = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 500 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 900 }] } },
      ],
    });
    expect(r.results[1]).toEqual({ payout: 400, remainingCap: 400 });
    expect(r.results[2]).toEqual({ payout: 400, remainingCap: 0 });
  });
  it('halves high enchantment, full for dragon', () => {
    const r = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'staff', enchantment: 8 }, { type: 'sword', material: 'dragon' }] },
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'staff', amount: 400 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'sword', amount: 400 }] } },
      ],
    });
    expect(r.results[1]).toMatchObject({ payout: 100 });
    expect(r.results[2]).toMatchObject({ payout: 300 });
  });
});
