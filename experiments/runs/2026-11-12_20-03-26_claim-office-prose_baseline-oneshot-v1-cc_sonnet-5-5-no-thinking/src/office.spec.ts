import { describe, expect, it } from 'vitest';
import { runScenario } from './office.js';

describe('quote', () => {
  it('first sword, new customer: 100*1.1+5', () => {
    const r = runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{ type: 'sword' }] }] });
    expect(r.results[0]).toEqual({ premium: 115 });
  });
  it('bundles three alike components', () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
    });
    expect(r.results[0]).toEqual({ premium: Math.ceil(60 * 0.9) + 5 });
  });
});

describe('claim', () => {
  it('applies deductible and cap', () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'amulet', amount: 5000 }] } },
      ],
    });
    expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(r.results[2]).toEqual({ payout: 1100, remainingCap: 0 });
  });
});
