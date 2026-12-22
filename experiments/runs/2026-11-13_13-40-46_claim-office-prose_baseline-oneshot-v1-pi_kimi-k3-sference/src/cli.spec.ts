import { spawn } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runScenario } from './engine.js';
import type { Scenario } from './types.js';

function runCli(input: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'src/cli.ts']);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(`CLI exited with code ${String(code)}: ${stderr}`));
      }
    });
    child.stdin.write(input);
    child.stdin.end();
  });
}

describe('runScenario', () => {
  it('handles the quote-only schema example', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
          ],
        },
      ],
    };
    // 100 * 1.1 = 110, +5 = 115
    expect(runScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles the quote + two claims schema example', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'amulet', material: 'silver', enchantment: 2, cursed: false },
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
    // premium: 60 * 1.1 * 0.8 = 52.8 -> 53, +5 = 58
    // claim 1: 200 - 100 = 100, cap 1200 -> remaining 1100
    // claim 2: 250 - 100 = 150, remaining 950
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('supports multiple policies with repeat-contract discount', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
        {
          op: 'claim',
          policy: 1,
          incident: {
            cause: 'spill',
            damages: [{ itemType: 'potion', amount: 300 }],
          },
        },
      ],
    };
    // quote 1: 100 * 1.1 + 5 = 115
    // quote 2: 40 * 0.85 + 5 = 39
    // claim on policy 1: 300 - 100 = 200, cap 800 -> remaining 600
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 115 },
        { premium: 39 },
        { payout: 200, remainingCap: 600 },
      ],
    });
  });
});

describe('claim-office CLI', () => {
  it('reads JSON from stdin and writes JSON to stdout', async () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    const stdout = await runCli(input);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 115 }] });
  });
});
