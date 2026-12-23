import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const runCli = (scenario: unknown) =>
  spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

// Rejections: a non-zero exit status, only the error description on stderr,
// and nothing on stdout.
describe("Claim Office CLI", () => {
  it("CLI: answers the schema example on stdout with exit status 0", () => {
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
  it("CLI: reports an unknown item type on stderr with a non-zero exit status and empty stdout", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });

    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr.trim()).toBe("Unknown item type: broomstick");
  });

  describe("validation", () => {
    it("CLI: rejects a claim with a negative amount -- non-zero exit status, stderr description, empty stdout", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
        ],
      });

      expect(status).not.toBe(0);
      expect(stdout).toBe("");
      expect(stderr.trim()).toBe("Damage amount must not be negative");
    });
  });
});
