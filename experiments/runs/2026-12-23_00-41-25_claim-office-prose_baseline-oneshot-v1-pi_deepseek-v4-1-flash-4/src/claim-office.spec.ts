import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario } from './engine.js';

const runCli = (input: unknown) => {
  const proc = spawnSync('./claim-office', [], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  expect(proc.status).toBe(0);
  expect(proc.stderr).toBe('');
  return JSON.parse(proc.stdout);
};

describe('MHPCO claim office', () => {
  it('quotes a first sword policy with first-contract surcharge and fee', () => {
    expect(runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] }],
    })).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles example two quote and claims', () => {
    expect(runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
      ],
    })).toEqual({ results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }] });
  });

  it('applies cursed and high enchantment surcharges', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true, enchantment: 5 }] }],
    });
    // 100 * 1.5 * 1.3 * 1.1 + 5 = 219.5 -> 220
    expect(result).toEqual({ results: [{ premium: 220 }] });
  });

  it('prices component blocks and leftovers', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
    });
    // (60 + 25) * 1.1 + 5 = 98.5 -> 99
    expect(result).toEqual({ results: [{ premium: 99 }] });
  });

  it('uses repeat contract discount and loyalty discount', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
      ],
    });
    expect(result).toEqual({ results: [{ premium: 41 }, { premium: 33 }] });
  });

  it('applies enchantment and dragon material claim rules and cap', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword', enchantment: 8 }, { type: 'staff', material: 'dragon bone' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }, { itemType: 'staff', amount: 400 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'staff', amount: 4000 }] } },
      ],
    });
    // 500*0.5 + 400 = 650, minus deductible = 550. Cap = (1000+800)*2 = 3600
    expect(result.results[1]).toEqual({ payout: 550, remainingCap: 3050 });
    expect(result.results[2]).toEqual({ payout: 3050, remainingCap: 0 });
  });

  it('references policy by step index', () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'claim', policy: 1, incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 150 }] } },
      ],
    });
    expect(result.results[2]).toEqual({ payout: 50, remainingCap: 750 });
  });
});
