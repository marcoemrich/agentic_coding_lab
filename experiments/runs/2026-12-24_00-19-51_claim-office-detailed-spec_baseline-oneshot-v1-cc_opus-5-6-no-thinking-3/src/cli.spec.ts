// @ts-expect-error the project has no @types/node
import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

const runCli = (input: string) => spawnSync('bin/claim-office', { input, encoding: 'utf8' });
const scenario = (itemType: string) =>
  JSON.stringify({
    customer: { yearsWithMHPCO: 5 },
    steps: [
      { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType, amount: 200 }] } },
    ],
  });

it('writes the results to stdout', () => {
  const { status, stdout, stderr } = runCli(scenario('amulet'));
  expect({ status, stderr }).toEqual({ status: 0, stderr: '' });
  expect(JSON.parse(stdout)).toEqual({
    results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
  });
});

it.each([scenario('sword'), 'not json', ''])('fails without any stdout on invalid input', (input) => {
  const { status, stdout, stderr } = runCli(input);
  expect(status).toBe(1);
  expect(stdout).toBe('');
  expect(stderr).not.toBe('');
});
