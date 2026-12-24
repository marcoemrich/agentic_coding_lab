import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const run = (input: string) =>
  spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });
const runScenario = (yearsWithMHPCO: number, steps: unknown[]) =>
  run(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));
const quote = (...items: object[]) => ({ op: 'quote', items });
const claim = (policy: number, itemType: string, amount: number) =>
  ({ op: 'claim', policy, incident: { cause: 'fire', damages: [{ itemType, amount }] } });
const sword = { type: 'sword' };

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const { status, stdout, stderr } = runScenario(5, [
      quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
      claim(0, 'amulet', 200),
    ]);
    expect(stderr).toBe('');
    expect(status).toBe(0);
    // 60 - 12 loyalty + 6 first insurance + 5 fee
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('discounts later quotes and resolves policies by step index', () => {
    const { stdout } = runScenario(3, [
      quote({ type: 'potion' }),
      claim(0, 'potion', 200),
      quote({ ...sword, enchantment: 7, cursed: true }),
      claim(2, 'sword', 1500),
      claim(0, 'potion', 900),
      claim(2, 'sword', 1500),
    ]);
    expect(JSON.parse(stdout).results).toEqual([
      { premium: 41 },
      { payout: 100, remainingCap: 700 },
      { premium: 160 },
      { payout: 1400, remainingCap: 600 },
      { payout: 700, remainingCap: 0 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it.each([
    ['unknown item type', [quote(sword), quote({ type: 'broomstick' })]],
    ['uninsured damaged item', [quote(sword), claim(0, 'amulet', 200)]],
    ['negative damage', [quote(sword), claim(0, 'sword', -200)]],
    ['missing policy', [quote(sword), claim(7, 'sword', 200)]],
    ['policy index of a claim step', [quote(sword), claim(0, 'sword', 200), claim(1, 'sword', 200)]],
    ['unknown operation', [{ op: 'refund' }]],
  ])('fails without results on %s', (_name, steps) => {
    const { status, stdout, stderr } = runScenario(0, steps);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^Error: .+/);
  });

  it.each(['not json', '{}', 'null'])('fails on malformed input %s', (input) => {
    const { status, stdout, stderr } = run(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^Error: .+/);
  });
});
