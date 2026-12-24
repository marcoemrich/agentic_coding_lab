import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function runCli(input: string) {
  return spawnSync(process.execPath, ['--import', 'tsx', 'src/cli.ts'], { input, encoding: 'utf8' });
}

const run = (yearsWithMHPCO: number, steps: unknown[]) =>
  runCli(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));
const quote = (...types: string[]) => ({ op: 'quote', items: types.map((type) => ({ type })) });
const claim = (policy: number, itemType: string, amount: number) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const amulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
    const result = run(5, [{ op: 'quote', items: [amulet] }, claim(0, 'amulet', 200)]);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('discounts follow-up quotes and keeps caps separate, by step index', () => {
    const steps = [quote('potion'), claim(0, 'potion', 900), quote('potion'), claim(2, 'potion', 200), claim(0, 'potion', 200)];
    expect(JSON.parse(run(0, steps).stdout)).toEqual({
      results: [
        { premium: 49 },
        { payout: 800, remainingCap: 0 },
        { premium: 43 },
        { payout: 100, remainingCap: 700 },
        { payout: 0, remainingCap: 0 },
      ],
    });
  });

  it('accepts a scenario without steps', () => {
    expect(JSON.parse(run(0, []).stdout)).toEqual({ results: [] });
  });

  it.each([
    ['unknown item type', [quote('sword'), quote('broom')]],
    ['uncovered damage', [quote('sword'), claim(0, 'amulet', 200)]],
    ['nonexistent policy', [quote('sword'), claim(7, 'sword', 200)]],
    ['policy index of a claim step', [quote('sword'), claim(0, 'sword', 200), claim(1, 'sword', 200)]],
    ['policy created only later', [claim(1, 'sword', 200), quote('sword')]],
    ['unknown operation', [quote('sword'), { op: 'cancel' }]],
  ])('rejects the whole scenario for %s', (_label, steps) => {
    const result = run(0, steps);
    expect(result.status).not.toBe(0);
    expect(result.stderr).not.toBe('');
    expect(result.stdout).toBe('');
  });

  it('rejects malformed JSON', () => {
    const result = runCli('{');
    expect(result.status).not.toBe(0);
    expect(result.stderr).not.toBe('');
    expect(result.stdout).toBe('');
  });
});
