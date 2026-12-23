import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..");
const cliPath = resolve(here, "cli.ts");
const tsxBin = resolve(projectRoot, "node_modules", ".bin", "tsx");
const binScript = resolve(projectRoot, "bin", "claim-office");

interface RunResult {
  stdout: string;
  stderr: string;
  status: number | null;
}

function runCli(command: string, args: string[], input: unknown): RunResult {
  const result = spawnSync(command, args, {
    input: JSON.stringify(input),
    encoding: "utf8",
  });
  return {
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    status: result.status,
  };
}

function runThroughTsxCli(input: unknown): RunResult {
  return runCli(tsxBin, [cliPath], input);
}

function runThroughBinScript(input: unknown): RunResult {
  return runCli("/bin/sh", [binScript], input);
}

const quoteOnlyScenario = {
  customer: { yearsWithMHPCO: 0 },
  steps: [
    {
      op: "quote",
      items: [
        { type: "sword", material: "steel", enchantment: 3, cursed: false },
      ],
    },
  ],
};

const quoteAndClaimsScenario = {
  customer: { yearsWithMHPCO: 5 },
  steps: [
    {
      op: "quote",
      items: [
        { type: "amulet", material: "silver", enchantment: 2, cursed: false },
      ],
    },
    {
      op: "claim",
      policy: 0,
      incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
    },
    {
      op: "claim",
      policy: 0,
      incident: {
        cause: "spell mishap",
        damages: [{ itemType: "amulet", amount: 250 }],
      },
    },
  ],
};

describe("claim-office CLI (src/cli.ts via tsx)", () => {
  it("quotes the schema example 1 scenario", () => {
    const result = runThroughTsxCli(quoteOnlyScenario);
    expect(result.status).toBe(0);
    // sword 100 G, first contract +10 %, plus the 5 G fee
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 115 }] });
  });

  it("processes the schema example 2 scenario end to end", () => {
    const result = runThroughTsxCli(quoteAndClaimsScenario);
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it("writes an empty results list for a scenario without steps", () => {
    const result = runThroughTsxCli({
      customer: { yearsWithMHPCO: 3 },
      steps: [],
    });
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [] });
  });

  it("fails loudly on malformed JSON", () => {
    const result = spawnSync(tsxBin, [cliPath], {
      input: "{not json",
      encoding: "utf8",
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).not.toBe("");
  });

  it("fails loudly on a claim without a preceding policy", () => {
    const result = runThroughTsxCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [] },
        },
      ],
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/unknown policy/i);
  });
});

describe("claim-office executable (bin/claim-office)", () => {
  it("produces the same result as the tsx entry point", () => {
    const result = runThroughBinScript(quoteAndClaimsScenario);
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});