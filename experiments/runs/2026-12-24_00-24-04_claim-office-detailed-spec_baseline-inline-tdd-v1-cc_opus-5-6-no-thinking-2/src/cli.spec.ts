import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CLI = fileURLToPath(new URL('./cli.ts', import.meta.url));

const runCli = (input: string) =>
  spawnSync(process.execPath, ['--import', 'tsx', CLI], { input, encoding: 'utf8' });

const quoteStep = (type: string) => ({
  op: 'quote',
  items: [{ type, material: 'silver', enchantment: 2, cursed: false }],
});

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes the results to stdout', () => {
    const { status, stdout, stderr } = runCli(
      JSON.stringify({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          quoteStep('amulet'),
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
          },
        ],
      }),
    );
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it.each([
    [
      'an invalid step after a valid one',
      JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [quoteStep('sword'), quoteStep('broom')],
      }),
      /^claim-office: Unknown item type: broom\n$/,
    ],
    ['malformed JSON', '{', /^claim-office: .+\n$/],
  ])('fails without results for %s', (_name, input, message) => {
    const { status, stdout, stderr } = runCli(input);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(message);
  });
});
