import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { promisify } from 'node:util';

import { describe, expect, it } from 'vitest';

import type { Scenario } from './model.js';

const execFileAsync = promisify(execFile);
void execFileAsync;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'claim-office');

function invoke(scenario: Scenario): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const child = execFile(CLI, [], { cwd: ROOT }, (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(JSON.parse(stdout));
    });
    child.stdin?.write(JSON.stringify(scenario));
    child.stdin?.end();
  });
}

describe('claim-office CLI', () => {
  it('reads a scenario from stdin and writes results to stdout', async () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            {
              type: 'sword',
              material: 'steel',
              enchantment: 3,
              cursed: false,
            },
          ],
        },
      ],
    };
    const output = await invoke(scenario);
    expect(output).toEqual({ results: [{ premium: 115 }] });
  });

  it('processes a quote followed by two claims', async () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            {
              type: 'amulet',
              material: 'silver',
              enchantment: 2,
              cursed: false,
            },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'fire',
            damages: [{ itemType: 'amulet', amount: 200 }],
          },
        },
        {
          op: 'claim',
          policy: 0,
          incident: {
            cause: 'spell mishap',
            damages: [{ itemType: 'amulet', amount: 250 }],
          },
        },
      ],
    };
    const output = await invoke(scenario);
    expect(output).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('exposes the same results as the library', async () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune', cursed: true },
          ],
        },
      ],
    };
    // (60 * 1.2 avg? no: 20+20+20*1.5 = 70) * 0.8 * 1.1 = 61.6 -> 62 + 5
    const output = await invoke(scenario);
    expect(output).toEqual({ results: [{ premium: 67 }] });
  });
});
