import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { verificationScenarios } from "./fixtures/verification-scenarios.js";

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, "cli.ts");

function runCli(input: unknown): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, ["--import", "tsx", cli], {
    input: JSON.stringify(input),
    encoding: "utf8",
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

describe("claim-office CLI", () => {
  it.each(verificationScenarios.map((scenario) => [scenario.name, scenario] as const))(
    "writes the expected results for: %s",
    (_name, scenario) => {
      const { status, stdout, stderr } = runCli(scenario.input);
      expect(stderr).toBe("");
      expect(status).toBe(0);
      expect(JSON.parse(stdout)).toEqual(scenario.expected);
    },
  );

  it("writes the results of a quote and a claim", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    });
    expect(status).toBe(0);
    const output = JSON.parse(stdout);
    expect(output.results).toHaveLength(2);
    expect(output.results[0]).toEqual({ premium: 59 });
    expect(output.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("fails on unknown item types", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).not.toBe("");
  });

  it("fails on damages for uninsured items", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3 }] },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
  });
});
