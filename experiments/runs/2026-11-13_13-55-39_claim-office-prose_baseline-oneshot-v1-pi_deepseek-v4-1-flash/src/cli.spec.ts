import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

interface RunOutput {
  readonly stdout: string;
  readonly stderr: string;
  readonly status: number | null;
}

function runCli(input: unknown): RunOutput {
  const result = spawnSync('pnpm', ['exec', 'tsx', 'src/cli.ts'], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  return { stdout: result.stdout, stderr: result.stderr, status: result.status };
}

describe('claim-office CLI', () => {
  it('writes a quote result for a single step', () => {
    const output = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 3 }] }],
    });
    expect(output.status).toBe(0);
    expect(output.stderr).toBe('');
    expect(JSON.parse(output.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('writes one result per step in input order', () => {
    const output = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', enchantment: 3 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fall', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fall again', damages: [{ itemType: 'sword', amount: 1500 }] },
        },
      ],
    });
    expect(output.status).toBe(0);
    expect(JSON.parse(output.stdout)).toEqual({
      results: [
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ],
    });
  });

  it('fails with a non-zero status and no results for an unknown item type', () => {
    const output = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'broomstick' }] }],
    });
    expect(output.status).not.toBe(0);
    expect(output.stdout).toBe('');
    expect(output.stderr).toMatch(/Unknown item type/);
  });

  it('fails when a claim damages an uninsured item', () => {
    const output = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
      ],
    });
    expect(output.status).not.toBe(0);
    expect(output.stdout).toBe('');
    expect(output.stderr).toMatch(/uninsured item/);
  });
});
