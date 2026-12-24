import { spawn } from 'node:child_process';
import { describe, expect, it } from 'vitest';

interface CliResult {
  status: number | null;
  stdout: string;
  stderr: string;
}

function runRaw(input: string): Promise<CliResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', 'src/cli.ts']);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
    child.stdin.end(input);
  });
}
const run = (steps: unknown, yearsWithMHPCO = 5) =>
  runRaw(JSON.stringify({ customer: { yearsWithMHPCO }, steps }));

const quote = (...types: string[]) => ({ op: 'quote', items: types.map((type) => ({ type })) });
const claim = (policy: number, itemType: string, amount: number) => ({
  op: 'claim',
  policy,
  incident: { cause: 'fire', damages: [{ itemType, amount }] },
});

describe.concurrent('claim-office CLI', () => {
  it('processes the schema example', async () => {
    const item = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false };
    const { status, stdout } = await run([{ op: 'quote', items: [item] }, claim(0, 'amulet', 200)]);
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it('refers to policies by step index, keeps caps apart and discounts follow-up quotes', async () => {
    const steps = [quote('sword'), claim(0, 'sword', 600), quote('potion'), claim(2, 'potion', 200), claim(0, 'sword', 200)];
    expect(JSON.parse((await run(steps, 0)).stdout)).toEqual({
      results: [
        { premium: 115 },
        { payout: 500, remainingCap: 1500 },
        { premium: 43 }, // 40 + 4 - 6 + 5
        { payout: 100, remainingCap: 700 },
        { payout: 100, remainingCap: 1400 },
      ],
    });
  });

  it('returns no results for a scenario without steps', async () => {
    expect(JSON.parse((await run([])).stdout)).toEqual({ results: [] });
  });

  it.each([
    ['unknown item type in a quote', [quote('sword'), quote('broom')]],
    ['uncovered item type in a claim', [quote('sword'), claim(0, 'amulet', 200)]],
    ['negative damage amount', [quote('sword'), claim(0, 'sword', -5)]],
    ['non-numeric damage amount', [quote('sword'), { ...claim(0, 'sword', 1), incident: { cause: 'x', damages: [{ itemType: 'sword' }] } }]],
    ['claim against a missing policy', [quote('sword'), claim(7, 'sword', 200)]],
    ['claim against a claim step', [quote('sword'), claim(0, 'sword', 200), claim(1, 'sword', 200)]],
    ['unknown operation', [quote('sword'), { op: 'cancel' }]],
  ])('fails without any output for: %s', async (_name, steps) => {
    const { status, stdout, stderr } = await run(steps);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: .+/);
  });

  it.each(['not json', '{}', 'null'])('fails for the malformed document %s', async (input) => {
    const { status, stdout, stderr } = await runRaw(input);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/^claim-office: .+/);
  });
});
