import { describe, expect, it } from 'vitest';
import { execFile } from 'node:child_process';
import { join } from 'node:path';

const CLI = join(process.cwd(), 'src', 'cli.ts');
const TSX = join(process.cwd(), 'node_modules', '.bin', 'tsx');

interface CliRun {
  code: number;
  stdout: string;
  stderr: string;
}

function runCli(input: unknown): Promise<CliRun> {
  return new Promise((resolve) => {
    const child = execFile(
      TSX,
      [CLI],
      { encoding: 'utf8' },
      (error, stdout, stderr) => {
        const code =
          error && typeof (error as { code?: number }).code === 'number'
            ? (error as { code?: number }).code ?? 1
            : 0;
        resolve({ code, stdout, stderr });
      },
    );
    child.stdin.end(typeof input === 'string' ? input : JSON.stringify(input));
  });
}

describe('claim-office CLI', () => {
  it('quotes a premium', async () => {
    const run = await runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
          ],
        },
      ],
    });
    expect(run.code).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('quotes and processes claims', async () => {
    const run = await runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'amulet', material: 'silver', enchantment: 2, cursed: false },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
      ],
    });
    expect(run.code).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it('fails on unknown item types', async () => {
    const run = await runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'broomstick' }] }],
    });
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe('');
    expect(run.stderr).toContain('broomstick');
  });

  it('fails on damages of items that are not covered', async () => {
    const run = await runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
      ],
    });
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe('');
    expect(run.stderr.length).toBeGreaterThan(0);
  });

  it('fails on negative damage amounts', async () => {
    const run = await runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'sword', amount: -200 }],
          },
        },
      ],
    });
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe('');
  });

  it('fails on invalid JSON', async () => {
    const run = await runCli('not json at all');
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe('');
  });
});
