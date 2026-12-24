import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const cli = (input: string) => spawnSync('bin/claim-office', { input, encoding: 'utf8' });
const scenario = (amount: number) =>
  JSON.stringify({
    customer: { yearsWithMHPCO: 5 },
    steps: [
      { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount }] } },
    ],
  });

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const { status, stdout, stderr } = cli(scenario(200));
    expect({ status, stderr }).toEqual({ status: 0, stderr: '' });
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it.each([['an invalid step', scenario(-1)], ['malformed JSON', '{']])(
    'fails without results on %s',
    (_name, input) => {
      const { status, stdout, stderr } = cli(input);
      expect(status).toBe(1);
      expect(stdout).toBe('');
      expect(stderr).toMatch(/^claim-office: /);
    },
  );
});
