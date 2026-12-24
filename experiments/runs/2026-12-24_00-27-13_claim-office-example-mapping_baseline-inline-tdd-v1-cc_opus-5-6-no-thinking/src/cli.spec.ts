import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const runRaw = (input: string) =>
  spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });
const run = (yearsWithMHPCO: number, ...steps: unknown[]) =>
  runRaw(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));
const quote = (...items: unknown[]) => ({ op: 'quote', items });
const claim = (policy: unknown, itemType: string, amount: unknown) => ({
  op: 'claim',
  policy,
  incident: { cause: 'dragon', damages: [{ itemType, amount }] },
});
const sword = { type: 'sword', material: 'steel', enchantment: 3 };

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const amulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
    const { status, stdout } = run(5, quote(amulet), claim(0, 'amulet', 200));
    expect(status).toBe(0);
    // 60 - 12 + 6 + 5 = 59
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('discounts contracts after the first, ignoring claims in between', () => {
    const cursed = { ...sword, enchantment: 7, cursed: true };
    const { stdout } = run(3, quote(sword), claim(0, 'sword', 1500), quote(cursed), claim(2, 'sword', 500), claim(0, 'sword', 1500));
    expect(JSON.parse(stdout).results).toEqual([
      { premium: 95 },
      { payout: 1400, remainingCap: 600 },
      { premium: 160 },
      { payout: 400, remainingCap: 1600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it('returns no results for no steps', () => {
    expect(JSON.parse(run(0).stdout)).toEqual({ results: [] });
  });

  it.each([
    ['unknown item type', () => run(0, quote(sword), quote({ type: 'broomstick' })), 'broomstick'],
    ['uninsured damage', () => run(0, quote(sword), claim(0, 'amulet', 200)), 'amulet'],
    ['negative damage', () => run(0, quote(sword), claim(0, 'sword', -200)), '-200'],
    ['non-numeric damage', () => run(0, quote(sword), claim(0, 'sword', '200')), 'amount'],
    ['missing policy', () => run(0, quote(sword), claim(7, 'sword', 200)), 'policy'],
    ['policy index of a claim', () => run(0, quote(sword), claim(0, 'sword', 200), claim(1, 'sword', 200)), 'policy'],
    ['unknown op', () => run(0, { op: 'refund' }), 'refund'],
    ['malformed JSON', () => runRaw('{'), 'JSON'],
    ['missing customer', () => runRaw('{"steps":[]}'), 'customer'],
    ['missing steps', () => runRaw('{"customer":{"yearsWithMHPCO":1}}'), 'steps'],
  ])('fails on %s', (_name, execute, message) => {
    const { status, stdout, stderr } = execute();
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: /);
    expect(stderr).toContain(message);
  });
});
