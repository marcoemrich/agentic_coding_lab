import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const CLI = ['--import', 'tsx', 'src/cli.ts'];

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

function runCli(input: unknown): Run {
  const result = spawnSync(process.execPath, CLI, {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

describe('cli: stdin to stdout', () => {
  it('writes quote results as JSON', () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3 }] }],
    });
    expect(run.status).toBe(0);
    expect(run.stderr).toBe('');
    expect(JSON.parse(run.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('writes claim results as JSON', () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2 }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
      ],
    });
    expect(run.status).toBe(0);
    const parsed = JSON.parse(run.stdout) as { results: unknown[] };
    expect(parsed.results).toHaveLength(2);
    expect(parsed.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('fails with a stderr message and no stdout for an unknown item type', () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'broomstick' }] }],
    });
    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe('');
    expect(run.stderr).toMatch(/broomstick/);
  });

  it('fails for a negative damage amount', () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'x', damages: [{ itemType: 'sword', amount: -200 }] },
        },
      ],
    });
    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe('');
  });

  it('fails for malformed stdin', () => {
    const result = spawnSync(process.execPath, CLI, { input: 'not json', encoding: 'utf8' });
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe('');
  });
});
