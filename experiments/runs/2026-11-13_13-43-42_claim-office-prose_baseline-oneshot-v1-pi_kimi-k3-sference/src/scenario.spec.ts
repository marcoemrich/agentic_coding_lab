import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario.js';
import { Scenario } from './types.js';

describe('runScenario', () => {
  it('handles schema example 1 (quote only)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] },
      ],
    };
    // 100 * 1.1 + 5 = 115
    expect(runScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles schema example 2 (quote followed by two claims)', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    };
    // premium: 60 * 0.8 = 48; 48 * 1.1 + 5 = 57.8 -> 58
    // insurance sum 600 -> cap 1200
    // claim 1: 200 - 100 = 100 -> remaining 1100
    // claim 2: 250 - 100 = 150 -> remaining 950
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('counts only quote steps for the contract sequence modifiers', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 150 }] } },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[0]).toEqual({ premium: 115 }); // first: +10 %
    expect(results[1]).toEqual({ payout: 50, remainingCap: 1950 });
    expect(results[2]).toEqual({ premium: 90 }); // second contract: -15 % (100 * 0.85 + 5)
  });

  it('keeps a separate payout cap per policy', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] }, // sum 1000, cap 2000
        { op: 'quote', items: [{ type: 'potion' }] }, // sum 400, cap 800
        { op: 'claim', policy: 0, incident: { cause: 'x', damages: [{ itemType: 'sword', amount: 2100 }] } },
        { op: 'claim', policy: 1, incident: { cause: 'x', damages: [{ itemType: 'potion', amount: 2100 }] } },
      ],
    };
    const { results } = runScenario(scenario);
    expect(results[2]).toEqual({ payout: 2000, remainingCap: 0 });
    expect(results[3]).toEqual({ payout: 800, remainingCap: 0 });
  });

  it('rejects a claim against a step that created no policy', () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 1, incident: { cause: 'x', damages: [] } },
      ],
    };
    expect(() => runScenario(scenario)).toThrow();
  });
});

describe('claim-office CLI', () => {
  it('reads JSON from stdin and writes JSON to stdout', () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 350 }] } },
      ],
    });
    const stdout = execFileSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 115 }, { payout: 250, remainingCap: 1750 }],
    });
  });
});
