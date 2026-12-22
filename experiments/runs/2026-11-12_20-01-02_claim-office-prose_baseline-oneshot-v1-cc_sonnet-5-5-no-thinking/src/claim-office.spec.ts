import { describe, it, expect } from 'vitest';
import { run } from './claim-office';

describe('claim office', () => {
  it('quotes a first plain sword', () => {
    const r = run({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{ type: 'sword' }] }] });
    expect(r.results[0]).toEqual({ premium: 115 });
  });

  it('bundles three alike components', () => {
    const r = run({
      customer: { yearsWithMHPCO: 2 },
      steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
    });
    // 60 * (1 - 0.2 + 0.1) = 54 + 5
    expect(r.results[0]).toEqual({ premium: 59 });
  });

  it('applies deductible, cap and halving', () => {
    const r = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'amulet', amount: 5000 }] } },
      ],
    });
    expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(r.results[2]).toEqual({ payout: 1100, remainingCap: 0 });
  });
});
