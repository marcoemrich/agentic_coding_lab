import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const runRaw = (input: string) =>
  spawnSync(process.execPath, ['--import', 'tsx', 'src/cli.ts'], { input, encoding: 'utf8' });
const run = (steps: unknown[], yearsWithMHPCO = 0) =>
  runRaw(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));
const quote = (...items: unknown[]) => ({ op: 'quote', items });
const claim = (policy: number, ...damages: unknown[]) =>
  ({ op: 'claim', policy, incident: { cause: 'fire', damages } });
const sword = { type: 'sword', material: 'steel', enchantment: 3 };
const swordDamage = { itemType: 'sword', amount: 1500 };

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const { status, stdout, stderr } = run([
      quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
      claim(0, { itemType: 'amulet', amount: 200 }),
    ], 5);
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('refers to policies by step index and discounts contracts after the first', () => {
    const { stdout } = run([
      quote(sword), claim(0, swordDamage), quote(sword), claim(2, swordDamage), claim(0, swordDamage),
    ]);
    expect(JSON.parse(stdout).results).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 },
      { premium: 100 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });

  it.each([
    ['unknown item type', [quote(sword), quote({ type: 'broomstick' })], /broomstick/],
    ['uninsured item', [quote(sword), claim(0, { itemType: 'amulet', amount: 200 })], /amulet/],
    ['negative amount', [quote(sword), claim(0, { itemType: 'sword', amount: -200 })], /-200/],
    ['non-numeric amount', [quote(sword), claim(0, { itemType: 'sword', amount: 'lots' })], /lots/],
    ['unknown policy', [quote(sword), claim(1, swordDamage)], /policy/i],
    ['policy index of a claim step', [quote(sword), claim(0, swordDamage), claim(1, swordDamage)], /policy/i],
    ['unknown operation', [{ op: 'bribe' }], /bribe/],
  ])('rejects %s', (_name, steps, message) => {
    const { status, stdout, stderr } = run(steps);
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).toMatch(message);
  });

  it('rejects malformed JSON', () => {
    const { status, stdout, stderr } = runRaw('{');
    expect(status).not.toBe(0);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/JSON/);
  });
});
