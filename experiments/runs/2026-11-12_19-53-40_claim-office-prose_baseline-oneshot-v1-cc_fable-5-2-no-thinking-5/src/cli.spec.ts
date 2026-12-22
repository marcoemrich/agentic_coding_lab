import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const executable = fileURLToPath(new URL('../claim-office', import.meta.url));

const run = (stdin: string) => {
  const { status, stdout, stderr } = spawnSync(executable, { input: stdin, encoding: 'utf8' });
  return { status, stdout, stderr };
};

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes the results to stdout', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    };

    const { status, stdout, stderr } = run(JSON.stringify(scenario));

    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });

  it('writes nothing but one JSON document to stdout', () => {
    const { stdout } = run('{"customer": {"yearsWithMHPCO": 0}, "steps": []}');
    expect(stdout).toBe('{"results":[]}\n');
  });

  it('fails with a message on stderr when stdin is not JSON', () => {
    const { status, stdout, stderr } = run('not json');
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toContain('claim-office: stdin is not valid JSON');
  });

  it('fails with a message on stderr when the scenario is invalid', () => {
    const { status, stdout, stderr } = run('{"customer": {"yearsWithMHPCO": 0}, "steps": [{"op": "claim", "policy": 0, "incident": {"cause": "fire", "damages": []}}]}');
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toBe('claim-office: steps[0].policy must be the index of an earlier quote step, but was 0\n');
  });
});
