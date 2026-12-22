import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { run } from './run';

const QUOTE_ONLY = {
  customer: { yearsWithMHPCO: 0 },
  steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3 }] }],
};

describe('run', () => {
  it('serializes the results document for a quote', () => {
    expect(JSON.parse(run(JSON.stringify(QUOTE_ONLY)))).toEqual({
      results: [{ premium: 115 }],
    });
  });

  it('serializes quote and claim results', () => {
    const input = {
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
    expect(JSON.parse(run(JSON.stringify(input)))).toEqual({
      results: [
        { premium: 59 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('rejects invalid JSON', () => {
    expect(() => run('{not json')).toThrow(/not valid JSON/);
  });

  it('rejects a scenario that violates the schema', () => {
    expect(() => run(JSON.stringify({ customer: {}, steps: [] }))).toThrow(
      /customer\.yearsWithMHPCO/,
    );
  });
});

describe('claim-office CLI', () => {
  const cli = (input: string) =>
    spawnSync('pnpm', ['exec', 'tsx', 'src/cli.ts'], {
      cwd: process.cwd(),
      input,
      encoding: 'utf8',
    });

  it('writes the results document to stdout and nothing to stderr', () => {
    const result = cli(JSON.stringify(QUOTE_ONLY));
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('exits non-zero with a stderr description on invalid input', () => {
    const result = cli('{not json');
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(/not valid JSON/);
  });
});
