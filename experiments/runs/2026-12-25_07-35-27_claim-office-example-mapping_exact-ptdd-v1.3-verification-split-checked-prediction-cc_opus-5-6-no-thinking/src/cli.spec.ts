import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const runCli = (scenario: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });

const claimScenario = (yearsWithMHPCO: number, item: { type: string }, amount: number) => ({
  customer: { yearsWithMHPCO },
  steps: [
    { op: "quote", items: [item] },
    {
      op: "claim",
      policy: 0,
      incident: { cause: "fire", damages: [{ itemType: item.type, amount }] },
    },
  ],
});

describe("Claim Office", () => {
  describe("command line", () => {
    it("writes the results of the schema example to stdout -- premium 59 G, payout 100 G, remaining cap 1100 G", () => {
      const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
      const { status, stdout } = runCli(claimScenario(5, amulet, 200));
      expect(status).toBe(0);
      expect(JSON.parse(stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      });
    });
    it("reports a rejected scenario on stderr -- non-zero status, description on stderr, empty stdout", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          { op: "quote", items: [{ type: "broomstick" }] },
        ],
      });
      expect(status).toBeGreaterThan(0);
      expect(stdout).toBe("");
      expect(stderr).toBe("Unknown item type: broomstick\n");
    });
  });

  describe("validation", () => {
    it("reports a negative damage amount on the command line -- non-zero status, stderr, empty stdout", () => {
      const { status, stdout, stderr } = runCli(claimScenario(0, { type: "sword" }, -200));
      expect(status).toBeGreaterThan(0);
      expect(stdout).toBe("");
      expect(stderr).toBe("Damage amount must not be negative: -200\n");
    });
  });
});
