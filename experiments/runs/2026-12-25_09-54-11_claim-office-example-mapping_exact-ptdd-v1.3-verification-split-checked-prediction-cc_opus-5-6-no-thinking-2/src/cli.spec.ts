import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cliPath = fileURLToPath(new URL("./cli.ts", import.meta.url));

const runCli = (scenario: unknown) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--import", "tsx", cliPath], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
};

const runSwordClaim = (...damages: { itemType: string; amount: number }[]) =>
  runCli({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });

describe("claim-office CLI", () => {
  it("writes the results of the schema example to stdout -- premium 59 G, payout 100 G, remaining cap 1100 G", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(stderr).toBe("");
    expect(stdout).not.toBe("");
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    expect(status).toBe(0);
  });
  it("reports a rejected scenario -- non-zero status, only the error description on stderr, empty stdout", () => {
    const result = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [{ type: "broomstick" }] }] });
    expect(result).toEqual({ status: 1, stdout: "", stderr: "Unknown item type: broomstick\n" });
  });

  describe("validation", () => {
    it("rejects a damage to an uncovered item after a valid quote -- non-zero status, stderr description, empty stdout", () => {
      const result = runSwordClaim({ itemType: "amulet", amount: 500 });
      expect(result).toEqual({ status: 1, stdout: "", stderr: "Item not covered by policy: amulet\n" });
    });
    it("rejects more sword damages than insured swords -- non-zero status, stderr description, empty stdout", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(runSwordClaim(damage, damage)).toEqual({ status: 1, stdout: "", stderr: "Item not covered by policy: sword\n" });
    });
    it("rejects a negative damage amount -- non-zero status, stderr description, empty stdout", () => {
      const result = runSwordClaim({ itemType: "sword", amount: -200 });
      expect(result).toEqual({ status: 1, stdout: "", stderr: "Invalid damage amount: -200\n" });
    });
  });
});
