import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

function runRaw(input: string) {
  return spawnSync(process.execPath, ['--import', 'tsx', cli], { input, encoding: 'utf8' });
}
const run = (steps: unknown, yearsWithMHPCO: unknown = 0) =>
  runRaw(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));

const quote = (...items: unknown[]) => ({ op: 'quote', items });
const claim = (policy: unknown, ...damages: unknown[]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages },
});
const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };
const swordDamage = (amount: unknown) => ({ itemType: 'sword', amount });

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const amulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
    const result = run([quote(amulet), claim(0, { itemType: 'amulet', amount: 200 })], 5);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it('treats every quote after the first as a follow-up contract, even after a claim', () => {
    const result = run([quote(sword), claim(0, swordDamage(500)), quote(sword), quote(sword)]);
    expect(JSON.parse(result.stdout).results).toEqual([
      { premium: 115 },
      { payout: 400, remainingCap: 1600 },
      { premium: 100 },
      { premium: 100 },
    ]);
  });

  it('refers to policies by step index and tracks their caps separately', () => {
    const steps = [quote(sword), claim(0, swordDamage(1500)), quote(sword)];
    const result = run([...steps, claim(2, swordDamage(1500)), claim(0, swordDamage(1500))]);
    expect(JSON.parse(result.stdout).results.slice(3)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it('returns no results for no steps', () => {
    expect(JSON.parse(run([]).stdout)).toEqual({ results: [] });
  });

  it.each([
    ['unknown item type', [quote(sword), quote({ type: 'broomstick' })], /broomstick/],
    ['uninsured damage', [quote(sword), claim(0, { itemType: 'amulet', amount: 1 })], /not covered/],
    ['negative amount', [quote(sword), claim(0, swordDamage(-200))], /negative/],
    ['non-numeric amount', [quote(sword), claim(0, swordDamage('500'))], /amount/],
    ['unknown policy', [quote(sword), claim(1, swordDamage(500))], /policy/i],
    ['policy index of a claim', [quote(sword), claim(0), claim(1)], /policy/i],
    ['unknown operation', [{ op: 'refund' }], /refund/],
    ['missing items', [{ op: 'quote' }], /items/],
    ['non-integer enchantment', [quote({ ...sword, enchantment: '9' })], /enchantment/],
    ['non-boolean curse', [quote({ ...sword, cursed: 'no' })], /cursed/],
    ['missing incident', [quote(sword), { op: 'claim', policy: 0 }], /incident/],
    ['missing steps', undefined, /steps/],
  ])('fails without stdout on %s', (_name, steps, message) => {
    const result = run(steps);
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(message);
  });

  it('fails on a non-integer customer history', () => {
    const result = run([], 'many');
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/yearsWithMHPCO/);
  });

  it('fails on malformed JSON', () => {
    const result = runRaw('{');
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(/JSON/);
  });
});
