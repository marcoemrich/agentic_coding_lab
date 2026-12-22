import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const tsxBin = resolve(here, '../node_modules/.bin/tsx');
const cliPath = resolve(here, 'cli.ts');

/** Runs the CLI the way an office clerk would: JSON in on stdin, JSON out on stdout. */
function runCli(input: string): unknown {
  const stdout = execFileSync(tsxBin, [cliPath], { input, encoding: 'utf8' });
  return JSON.parse(stdout);
}

const example1 = JSON.stringify({
  customer: { yearsWithMHPCO: 0 },
  steps: [
    {
      op: 'quote',
      items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
    },
  ],
});

const example2 = JSON.stringify({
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

describe('claim-office CLI', () => {
  it('answers schema example 1 with a single premium', () => {
    expect(runCli(example1)).toEqual({ results: [{ premium: 115 }] });
  });

  it('answers schema example 2 with a premium and two claim payouts', () => {
    expect(runCli(example2)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('handles several quotes and claims in one scenario', () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'staff', material: 'ebonwood', enchantment: 6, cursed: true },
            { type: 'rune', material: 'granite', enchantment: 0, cursed: false },
            { type: 'rune', material: 'granite', enchantment: 0, cursed: false },
            { type: 'rune', material: 'granite', enchantment: 0, cursed: false },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'lightning',
            damages: [
              { itemType: 'staff', amount: 500 },
              { itemType: 'rune', amount: 200 },
            ],
          },
        },
      ],
    });
    // staff: 80 * (1 + 0.5 + 0.3) = 144; runes: 60; total 204
    // * 0.80 (loyal) * 1.10 (first) = 179.52; + 5 = 184.52 → 185
    // cap: 2 * (800 + 3 * 250) = 3100
    // claim: staff enchant 6 < 8 → full 500; runes full 200; 700 - 100 = 600
    expect(runCli(input)).toEqual({
      results: [
        { premium: 185 },
        { payout: 600, remainingCap: 2500 },
      ],
    });
  });

  it('writes a JSON document (parseable, newline-terminated)', () => {
    const stdout = execFileSync(tsxBin, [cliPath], { input: example1, encoding: 'utf8' });
    expect(stdout.trimEnd().endsWith('}')).toBe(true);
    expect(() => JSON.parse(stdout)).not.toThrow();
  });
});
