import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CLI = fileURLToPath(new URL('./cli.ts', import.meta.url));

function runRaw(input: string) {
  return spawnSync(process.execPath, ['--import', 'tsx', CLI], { input, encoding: 'utf8' });
}
const run = (steps: unknown, yearsWithMHPCO: unknown = 0) =>
  runRaw(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));

const quote = (...types: string[]) => ({ op: 'quote', items: types.map((type) => ({ type })) });
const claim = (policy: unknown, itemType: string, amount: unknown) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

describe('claim-office CLI', () => {
  it('processes the schema example', () => {
    const items = [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }];
    const { status, stdout } = run([{ op: 'quote', items }, claim(0, 'amulet', 200)], 5);
    expect(status).toBe(0);
    // 60 + 6 - 12 + 5
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  it('discounts follow-up quotes and keeps policies, addressed by step index, apart', () => {
    const { stdout } = run([
      quote('sword'),
      claim(0, 'sword', 1100),
      quote('sword'),
      claim(2, 'sword', 200),
      claim(0, 'sword', 1100),
    ]);
    expect(JSON.parse(stdout).results).toEqual([
      { premium: 115 },
      { payout: 1000, remainingCap: 1000 },
      { premium: 100 },
      { payout: 100, remainingCap: 1900 },
      { payout: 1000, remainingCap: 0 },
    ]);
  });

  it('returns no results for a scenario without steps', () => {
    expect(JSON.parse(run([]).stdout)).toEqual({ results: [] });
  });

  it.each<[string, unknown[]]>([
    ['unknown item type', [quote('sword'), quote('broomstick')]],
    ['uncovered damage', [quote('sword'), claim(0, 'amulet', 200)]],
    ['negative damage', [quote('sword'), claim(0, 'sword', -1)]],
    ['non-integer damage', [quote('sword'), claim(0, 'sword', '200')]],
    ['claim on a missing policy', [quote('sword'), claim(7, 'sword', 200)]],
    ['claim on a later quote', [claim(1, 'sword', 200), quote('sword')]],
    ['claim on a claim step', [quote('sword'), claim(0, 'sword', 200), claim(1, 'sword', 200)]],
    ['unknown operation', [quote('sword'), { op: 'refund' }]],
    ['missing items', [{ op: 'quote' }]],
    ['mistyped enchantment', [{ op: 'quote', items: [{ type: 'sword', enchantment: '9' }] }]],
    ['mistyped cursed flag', [{ op: 'quote', items: [{ type: 'sword', cursed: 'false' }] }]],
    ['missing incident', [quote('sword'), { op: 'claim', policy: 0 }]],
  ])('rejects the whole scenario: %s', (_name, steps) => {
    const { status, stdout, stderr } = run(steps);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: .+\n$/);
  });

  it.each(['not json', 'null', '{"steps": []}', '{"customer": {"yearsWithMHPCO": 1}}'])(
    'rejects the malformed document %s',
    (input) => {
      const { status, stdout, stderr } = runRaw(input);
      expect(status).toBe(1);
      expect(stdout).toBe('');
      expect(stderr).toMatch(/^claim-office: .+\n$/);
    },
  );
});
