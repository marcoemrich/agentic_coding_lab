import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const CLI = ['tsx', 'src/cli.ts'];

function runCli(scenario: unknown): { stdout: string; stderr: string } {
  try {
    const stdout = execFileSync('npx', CLI, {
      input: JSON.stringify(scenario),
      encoding: 'utf8',
    });
    return { stdout, stderr: '' };
  } catch (error) {
    const failure = error as { stdout?: string; stderr?: string };
    return { stdout: failure.stdout ?? '', stderr: failure.stderr ?? '' };
  }
}

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes the results to stdout', () => {
    const { stdout } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });

    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('supports quotes and claims in one scenario', () => {
    const { stdout } = runCli({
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

    expect(JSON.parse(stdout)).toEqual({
      results: [
        { premium: 53 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});
