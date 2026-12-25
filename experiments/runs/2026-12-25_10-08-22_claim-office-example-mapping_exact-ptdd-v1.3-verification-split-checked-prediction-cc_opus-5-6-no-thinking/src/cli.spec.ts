import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--import", "tsx", cli], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function claimOnSword(...damages: { itemType: string; amount: number }[]) {
  return {
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "dragon", damages } },
    ],
  };
}

describe("claim-office CLI", () => {
  it("writes the results of the schema example to stdout -- premium 59, payout 100, remaining cap 1100", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(JSON.parse(stdout || "null")).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });
  it("reports a rejected scenario on stderr with a non-zero status and no stdout -- broomstick quote", () => {
    const result = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(result).toEqual({ status: 1, stdout: "", stderr: "claim-office: Unknown item type: broomstick\n" });
  });

  describe("validation", () => {
    it("rejects a claim for an uninsured item -- amulet damaged, only sword insured", () => {
      const { status, stdout, stderr } = runCli(claimOnSword({ itemType: "amulet", amount: 300 }));
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("amulet");
    });
    it("rejects a claim with more damages than insured items -- two sword damages, one sword", () => {
      const damage = { itemType: "sword", amount: 500 };
      const { status, stdout, stderr } = runCli(claimOnSword(damage, damage));
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("sword");
    });
    it("rejects a negative damage amount -- -200", () => {
      const { status, stdout, stderr } = runCli(claimOnSword({ itemType: "sword", amount: -200 }));
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("-200");
    });
  });
});
