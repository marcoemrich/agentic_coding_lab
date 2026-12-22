import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { run } from './run';

const executable = fileURLToPath(new URL('../bin/claim-office', import.meta.url));

const claimOffice = (stdin: string) => spawnSync(executable, { input: stdin, encoding: 'utf8' });

const quoteOnly = {
  customer: { yearsWithMHPCO: 0 },
  steps: [
    {
      op: 'quote',
      items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
    },
  ],
};

const quoteAndTwoClaims = {
  customer: { yearsWithMHPCO: 5 },
  steps: [
    {
      op: 'quote',
      items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
    },
    {
      op: 'claim',
      policy: 0,
      incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
    },
    {
      op: 'claim',
      policy: 0,
      incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
    },
  ],
};

describe('run', () => {
  it('answers schema example 1 (quote only)', () => {
    expect(JSON.parse(run(JSON.stringify(quoteOnly)))).toEqual({ results: [{ premium: 115 }] });
  });

  it('answers schema example 2 (quote followed by two claims)', () => {
    expect(JSON.parse(run(JSON.stringify(quoteAndTwoClaims)))).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('rejects input that is not JSON', () => {
    expect(() => run('not json')).toThrow(/stdin is not valid JSON/);
  });

  it('rejects JSON that is not a scenario', () => {
    expect(() => run('{"customer": {"yearsWithMHPCO": 0}}')).toThrow('steps: expected an array');
  });
});

describe('claim-office executable', () => {
  it('reads a scenario from stdin and writes the results to stdout', () => {
    const { status, stdout, stderr } = claimOffice(JSON.stringify(quoteAndTwoClaims));
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('reports invalid input on stderr and fails', () => {
    const { status, stdout, stderr } = claimOffice('{"customer": {}, "steps": []}');
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toBe('claim-office: customer.yearsWithMHPCO: expected an integer\n');
  });
});
