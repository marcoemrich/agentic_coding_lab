import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tsxBin = fileURLToPath(new URL('../node_modules/.bin/tsx', import.meta.url));
const cliEntry = fileURLToPath(new URL('./cli.ts', import.meta.url));

function runCli(input: unknown): string {
  return execFileSync(tsxBin, [cliEntry], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
}

describe('claim-office CLI', () => {
  it('quotes a premium (prompt example 1)', () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(JSON.parse(out)).toEqual({ results: [{ premium: 115 }] });
  });

  it('processes a quote followed by two claims (prompt example 2)', () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    });
    expect(JSON.parse(out)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('returns one result per input step, in order', () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'staff' }, { type: 'rune' }] },
        {
          op: 'claim',
          policy: 1,
          incident: {
            cause: 'crash',
            damages: [
              { itemType: 'staff', amount: 300 },
              { itemType: 'rune', amount: 100 },
            ],
          },
        },
      ],
    });
    const parsed = JSON.parse(out);
    expect(parsed.results).toHaveLength(3);
    expect(parsed.results[0]).toEqual({ premium: 49 }); // 40 * 1.1 = 44, + 5
    // 2nd contract: (80 + 25) * 0.85 = 89.25 -> 90, + 5 = 95
    expect(parsed.results[1]).toEqual({ premium: 95 });
    // 300 + 100 = 400, - 100 deductible = 300; cap = 2 * (800 + 250) = 2100
    expect(parsed.results[2]).toEqual({ payout: 300, remainingCap: 1800 });
  });
});
