import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const executable = fileURLToPath(new URL('../bin/claim-office', import.meta.url));
const run = (input: string) => spawnSync(executable, { input, encoding: 'utf8' });
const amulet = { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] };
const customer = { yearsWithMHPCO: 5 };

describe('claim-office', () => {
  it('processes the schema example', () => {
    const damages = [{ itemType: 'amulet', amount: 200 }];
    const steps = [amulet, { op: 'claim', policy: 0, incident: { cause: 'fire', damages } }];
    const { status, stdout } = run(JSON.stringify({ customer, steps }));
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it.each([
    ['malformed JSON', '{'],
    ['missing customer', JSON.stringify({ steps: [] })],
    ['unknown op', JSON.stringify({ customer, steps: [{ op: 'refund' }] })],
    ['an invalid step after a valid one',
      JSON.stringify({ customer, steps: [amulet, { op: 'quote', items: [{ type: 'broom' }] }] })],
  ])('rejects %s without any output', (_name, input) => {
    const { status, stdout, stderr } = run(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).not.toBe('');
  });
});
