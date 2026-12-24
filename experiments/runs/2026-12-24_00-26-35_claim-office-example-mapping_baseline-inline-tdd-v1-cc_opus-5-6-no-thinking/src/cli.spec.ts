import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const runRaw = (input: string) =>
  spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });
const run = (scenario: unknown) => runRaw(JSON.stringify(scenario));

const quote = (...items: object[]) => ({ op: 'quote', items });
const claim = (policy: unknown, ...damages: object[]) => ({
  op: 'claim',
  policy,
  incident: { cause: 'dragon', damages },
});
const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };
const newcomer = { yearsWithMHPCO: 0 };

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const { status, stdout } = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
        claim(0, { itemType: 'amulet', amount: 200 }),
      ],
    });
    expect(status).toBe(0);
    // 60 + 6 first insurance - 12 loyalty + 5 fee
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('discounts follow-up quotes and tracks the cap per policy by step index', () => {
    const { stdout } = run({
      customer: newcomer,
      steps: [
        quote(sword),
        claim(0, { itemType: 'sword', amount: 1500 }),
        quote(sword),
        claim(2, { itemType: 'sword', amount: 500 }),
        claim(0, { itemType: 'sword', amount: 1500 }),
      ],
    });
    expect(JSON.parse(stdout).results).toEqual([
      { premium: 115 },
      { payout: 1400, remainingCap: 600 },
      { premium: 100 },
      { payout: 400, remainingCap: 1600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it('returns no results for no steps', () => {
    expect(JSON.parse(run({ customer: newcomer, steps: [] }).stdout)).toEqual({ results: [] });
  });

  const swordDamage = { itemType: 'sword', amount: 200 };
  it.each<[string, unknown]>([
    ['an unknown item type', { customer: newcomer, steps: [quote(sword), quote({ type: 'broomstick' })] }],
    ['an uninsured damaged item', { customer: newcomer, steps: [quote(sword), claim(0, { itemType: 'amulet', amount: 1 })] }],
    ['a negative damage', { customer: newcomer, steps: [quote(sword), claim(0, { itemType: 'sword', amount: -200 })] }],
    ['a non-numeric damage', { customer: newcomer, steps: [quote(sword), claim(0, { itemType: 'sword', amount: '200' })] }],
    ['too many damages', { customer: newcomer, steps: [quote(sword), claim(0, swordDamage, swordDamage)] }],
    ['a policy index out of range', { customer: newcomer, steps: [quote(sword), claim(7, swordDamage)] }],
    ['a policy index of a claim step', { customer: newcomer, steps: [quote(sword), claim(0), claim(1)] }],
    ['an unknown operation', { customer: newcomer, steps: [{ op: 'cancel' }] }],
    ['a missing customer', { steps: [] }],
    ['a missing item list', { customer: newcomer, steps: [{ op: 'quote' }] }],
    ['a non-integer enchantment', { customer: newcomer, steps: [quote({ type: 'sword', enchantment: '9' })] }],
    ['a non-boolean curse', { customer: newcomer, steps: [quote({ type: 'sword', cursed: 'false' })] }],
    ['a missing incident', { customer: newcomer, steps: [quote(sword), { op: 'claim', policy: 0 }] }],
  ])('rejects %s', (_name, scenario) => {
    const { status, stdout, stderr } = run(scenario);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: .+\n$/);
  });

  it('rejects malformed JSON', () => {
    const { status, stdout, stderr } = runRaw('{');
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: /);
  });
});
