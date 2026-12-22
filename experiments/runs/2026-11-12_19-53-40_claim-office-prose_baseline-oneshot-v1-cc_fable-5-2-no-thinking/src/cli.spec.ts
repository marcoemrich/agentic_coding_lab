import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const EXECUTABLE = fileURLToPath(new URL('../bin/claim-office', import.meta.url));

const claimOffice = (input: string) => spawnSync(EXECUTABLE, { input, encoding: 'utf8' });

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes the results to stdout', () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ],
    };

    const { status, stdout, stderr } = claimOffice(JSON.stringify(scenario));

    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it('reports an invalid scenario on stderr and fails', () => {
    const { status, stdout, stderr } = claimOffice('{"customer": {"yearsWithMHPCO": 0}}');

    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toBe('claim-office: steps must be an array\n');
  });
});
