import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';

const run = (input: string) => spawnSync('npx', ['tsx', 'src/cli.ts'], { input, encoding: 'utf8' });

describe('claim-office CLI', () => {
  it('processes a quote followed by two claims', () => {
    const claim = (amount: number) => ({
      op: 'claim',
      policy: 0,
      incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount }] },
    });
    const { stdout, status } = run(
      JSON.stringify({
        customer: { yearsWithMHPCO: 5 },
        steps: [{ op: 'quote', items: [{ type: 'amulet' }] }, claim(200), claim(250)],
      }),
    );
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });

  it('fails with a message on stderr and no output for bad input', () => {
    const { stdout, stderr, status } = run('not json');
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toContain('claim-office:');
  });
});
