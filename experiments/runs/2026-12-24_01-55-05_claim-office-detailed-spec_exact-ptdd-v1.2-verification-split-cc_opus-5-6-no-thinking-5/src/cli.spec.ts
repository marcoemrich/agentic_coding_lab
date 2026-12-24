import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const runCli = (scenario: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

describe("claim-office CLI", () => {
  it("CLI answers the schema example -- premium 59, payout 100, remainingCap 1100", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("CLI exits non-zero with a stderr message and empty stdout for invalid input after valid steps", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "broomstick" }] },
      ],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("Unknown item type: broomstick\n");
  });
});
