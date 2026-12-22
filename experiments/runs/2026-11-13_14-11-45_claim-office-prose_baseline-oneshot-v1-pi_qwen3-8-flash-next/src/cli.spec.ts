import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);

const BIN = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'claim-office');

async function runClaimOffice(input: unknown): Promise<{ results: unknown[] }> {
  const { stdout } = await execFileAsync(BIN, [], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  return JSON.parse(stdout) as { results: unknown[] };
}

describe('claim-office CLI', () => {
  it('quotes a plain sword for a new customer (schema example 1)', async () => {
    const output = await runClaimOffice({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    // 100 * 1.10 + 5 = 115
    expect(output).toEqual({ results: [{ premium: 115 }] });
  });

  it('quotes and then processes two claims (schema example 2)', async () => {
    const output = await runClaimOffice({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    });
    expect(output).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('keeps results aligned with the step order for mixed operations', async () => {
    const output = await runClaimOffice({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: 'quote', items: [{ type: 'staff', material: 'wood', enchantment: 8, cursed: true }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'dragon breath', damages: [{ itemType: 'staff', amount: 400 }] },
        },
        { op: 'quote', items: [{ type: 'rune' }] },
      ],
    });
    // staff: ceil(80 * 1.8) = 144; 144 * 1.10 + 5 = 163.4 -> 164
    // claim: floor(400 * 0.5) - 100 = 100; cap 1600 - 100 = 1500
    // rune: 25 * 0.85 + 5 = 26.25 -> 27
    expect(output).toEqual({
      results: [
        { premium: 164 },
        { payout: 100, remainingCap: 1500 },
        { premium: 27 },
      ],
    });
  });

  it('fails with a non-zero exit code on invalid JSON', async () => {
    await expect(
      execFileAsync(BIN, [], { input: 'not json', encoding: 'utf8' }),
    ).rejects.toThrow();
  });
});
