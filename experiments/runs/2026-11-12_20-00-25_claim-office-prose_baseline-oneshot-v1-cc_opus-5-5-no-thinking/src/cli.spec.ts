import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes results to stdout', () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ],
    });
    const output = execFileSync('./claim-office', { input, encoding: 'utf8' });
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 53 }, { payout: 100, remainingCap: 1100 }] });
  });
});
