import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function run(input: string) {
  return spawnSync('node_modules/.bin/tsx', ['src/cli.ts'], { input, encoding: 'utf8' });
}

const scenario = (yearsWithMHPCO: number, steps: unknown[]) =>
  JSON.stringify({ customer: { yearsWithMHPCO }, steps });
const quote = (...types: string[]) => ({ op: 'quote', items: types.map((type) => ({ type })) });
const claim = (policy: number, itemType: string, amount: number) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

describe('claim-office CLI', () => {
  it('processes quotes and claims in order, with separate caps per policy', () => {
    const { status, stdout, stderr } = run(
      scenario(5, [
        quote('amulet'),
        claim(0, 'amulet', 200),
        quote('amulet'),
        claim(2, 'amulet', 300),
        claim(0, 'amulet', 200),
      ]),
    );
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [
        { premium: 59 },
        { payout: 100, remainingCap: 1100 },
        { premium: 50 },
        { payout: 200, remainingCap: 1000 },
        { payout: 100, remainingCap: 1000 },
      ],
    });
  });

  it('returns no results for a scenario without steps', () => {
    expect(JSON.parse(run(scenario(0, [])).stdout)).toEqual({ results: [] });
  });

  it.each([
    ['an unknown item after a valid step', scenario(0, [quote('sword'), quote('broom')])],
    ['an uncovered damage after a valid step', scenario(0, [quote('sword'), claim(0, 'rune', 200)])],
    ['a claim against a missing policy', scenario(0, [quote('sword'), claim(7, 'sword', 200)])],
    ['a claim against a claim step', scenario(0, [quote('sword'), claim(0, 'sword', 200), claim(1, 'sword', 200)])],
    ['an unknown operation', scenario(0, [{ op: 'refund' }])],
    ['malformed JSON', '{'],
  ])('fails without results on %s', (_name, input) => {
    const { status, stdout, stderr } = run(input);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: .+/);
  });
});
