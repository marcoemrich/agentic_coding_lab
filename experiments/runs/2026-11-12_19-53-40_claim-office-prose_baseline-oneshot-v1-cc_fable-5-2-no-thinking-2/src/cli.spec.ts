import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const executable = fileURLToPath(new URL('../bin/claim-office', import.meta.url));
const claimOffice = (stdin: string) => spawnSync(executable, { input: stdin, encoding: 'utf8' });

describe('claim-office', () => {
  it('writes the results of the scenario on stdin as JSON to stdout', () => {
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
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }] });
  });

  it.each([
    ['malformed JSON', '{"customer":', 'not valid JSON'],
    ['an invalid scenario', '{"customer":{"yearsWithMHPCO":0}}', 'steps: expected an array'],
    [
      'a claim against an unknown policy',
      '{"customer":{"yearsWithMHPCO":0},"steps":[{"op":"claim","policy":3,"incident":{"cause":"fire","damages":[]}}]}',
      'steps[0].policy',
    ],
  ])('reports %s on stderr and fails', (_, stdin, message) => {
    const { status, stdout, stderr } = claimOffice(stdin);

    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toContain(message);
  });
});
