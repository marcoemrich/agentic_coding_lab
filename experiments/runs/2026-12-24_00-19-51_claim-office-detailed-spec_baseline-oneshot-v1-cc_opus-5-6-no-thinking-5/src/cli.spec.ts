import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));
const runCli = (input: string) =>
  spawnSync(process.execPath, ['--import', 'tsx', cli], { input, encoding: 'utf8' });

const amulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const { status, stdout } = runCli(JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [amulet] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ],
    }));
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it.each([
    ['a late invalid step', JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [{ op: 'quote', items: [amulet] }, { op: 'quote', items: [{ type: 'broom' }] }],
    })],
    ['malformed JSON', '{'],
  ])('fails without output on %s', (_name, input) => {
    const { status, stdout, stderr } = runCli(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).not.toBe('');
  });
});
