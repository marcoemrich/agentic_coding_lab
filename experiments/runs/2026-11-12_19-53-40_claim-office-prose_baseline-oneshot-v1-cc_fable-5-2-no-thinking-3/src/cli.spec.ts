import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const executable = fileURLToPath(new URL('../claim-office', import.meta.url));

const run = (stdin: string) => spawnSync(executable, { input: stdin, encoding: 'utf8' });

describe('claim-office executable', () => {
  it('writes the result of a quote as JSON to stdout', () => {
    const result = run(
      JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      }),
    );

    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('processes a quote followed by two claims', () => {
    const result = run(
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
            incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
          },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
          },
        ],
      }),
    );

    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('reports invalid input on stderr and fails without writing results', () => {
    const result = run('{"customer": {"yearsWithMHPCO": 0}, "steps": [{"op": "refund"}]}');

    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain('claim-office: steps[0].op');
  });

  it('reports malformed JSON on stderr and fails', () => {
    const result = run('not json');

    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain('claim-office: input is not valid JSON');
  });
});
