import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const cliPath = join(projectRoot, 'src', 'cli.ts');

function runCli(input: unknown): unknown {
  const result = spawnSync('node_modules/.bin/tsx', [cliPath], {
    cwd: projectRoot,
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout);
}

describe('claim-office CLI', () => {
  it('reads JSON from stdin and writes JSON to stdout (quote only)', () => {
    const output = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(output).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles a quote followed by claims', () => {
    const output = runCli({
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
    });
    expect(output).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('is exposed as the claim-office executable', () => {
    const result = spawnSync(
      './claim-office',
      [],
      {
        cwd: projectRoot,
        input: JSON.stringify({
          customer: { yearsWithMHPCO: 0 },
          steps: [{ op: 'quote', items: [{ type: 'potion' }] }],
        }),
        encoding: 'utf8',
      },
    );
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 49 }] });
  });
});
