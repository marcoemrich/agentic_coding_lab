import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { run } from './cli.js';
import { Scenario } from './types.js';

const CLI = new URL('../bin/claim-office.mjs', import.meta.url).pathname;

function runCli(input: unknown): string {
  return execFileSync(process.execPath, [CLI], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
}

describe('claim-office cli', () => {
  it('writes the results of a quote to stdout', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    };
    const output = runCli(scenario);
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 115 }] });
  });

  it('writes the results of quotes and claims to stdout', () => {
    const scenario: Scenario = {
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
      ],
    };
    const output = runCli(scenario);
    expect(JSON.parse(output)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
      ],
    });
  });

  it('exposes the same behaviour programmatically', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'potion' }] }],
    };
    expect(run(scenario)).toEqual({ results: [{ premium: 49 }] });
  });
});
