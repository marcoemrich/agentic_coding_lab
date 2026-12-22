import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'claim-office');

function runCli(input: string): Promise<{ status: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(CLI, [], { cwd: ROOT });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d: Buffer) => {
      stdout += d;
    });
    child.stderr.on('data', (d: Buffer) => {
      stderr += d;
    });
    child.on('error', (err) => resolve({ status: 1, stdout, stderr: String(err) }));
    child.on('close', (code) => resolve({ status: code ?? 1, stdout, stderr }));
    child.stdin.write(input);
    child.stdin.end();
  });
}

describe('claim-office CLI', () => {
  it('quotes a single sword (prompt example 1)', async () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    const { status, stdout } = await runCli(input);
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles quote + two claims (prompt example 2)', async () => {
    const input = JSON.stringify({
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
    const { status, stdout } = await runCli(input);
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it('supports a full mixed scenario end to end', async () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: 'quote',
          items: [
            { type: 'sword', material: 'dragon', enchantment: 9, cursed: true },
            { type: 'rune' },
            { type: 'rune' },
            { type: 'rune' },
          ],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'dragon fire', damages: [{ itemType: 'sword', amount: 800 }] },
        },
      ],
    });
    const { status, stdout } = await runCli(input);
    expect(status).toBe(0);
    // sword: 100 * 1.5 * 1.3 = 195; runes: block of 3 = 60; sum 255
    // loyalty: 255 * 0.8 = 204; first contract: 204 * 1.1 = 224.4 -> 225; + 5 = 230
    // claim: dragon sword full 800 - 100 deductible = 700; cap 2 * (1000 + 750) = 3500 -> 2800
    expect(JSON.parse(stdout)).toEqual({
      results: [
        { premium: 230 },
        { payout: 700, remainingCap: 2800 },
      ],
    });
  });

  it('fails with a diagnostic on invalid JSON', async () => {
    const { status, stderr } = await runCli('{ not json');
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/invalid JSON/i);
  });

  it('fails with a diagnostic when a claim references an unknown policy', async () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: 'claim', policy: 0, incident: { cause: 'fire', damages: [] } }],
    });
    const { status, stderr } = await runCli(input);
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/unknown policy/);
  });
});
