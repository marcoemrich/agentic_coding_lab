import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const runCli = (input: string) =>
  spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });

const quote = { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] };
const claim = (amount: number) => ({
  op: 'claim',
  policy: 0,
  incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount }] },
});
const scenario = (...steps: unknown[]) =>
  JSON.stringify({ customer: { yearsWithMHPCO: 5 }, steps });

describe('cli', () => {
  it('processes the schema example', () => {
    const { status, stdout } = runCli(scenario(quote, claim(200)));
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it.each([
    ['a late invalid step', scenario(quote, claim(200), claim(-1))],
    ['malformed JSON', '{'],
  ])('fails without results on %s', (_name, input) => {
    const { status, stdout, stderr } = runCli(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).not.toBe('');
  });
});
