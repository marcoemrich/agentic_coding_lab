import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const cli = (input: string) =>
  spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });

const scenario = (amount: number) =>
  JSON.stringify({
    customer: { yearsWithMHPCO: 5 },
    steps: [
      {
        op: 'quote',
        items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
      },
      {
        op: 'claim',
        policy: 0,
        incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount }] },
      },
    ],
  });

describe('claim-office CLI', () => {
  it('writes the results to stdout', () => {
    const { status, stdout, stderr } = cli(scenario(200));
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
    expect(stderr).toBe('');
    expect(status).toBe(0);
  });

  it.each([
    ['an invalid step after a valid one', scenario(-1)],
    ['malformed JSON', '{'],
  ])('fails without results for %s', (_name, input) => {
    const { status, stdout, stderr } = cli(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).not.toBe('');
  });
});
