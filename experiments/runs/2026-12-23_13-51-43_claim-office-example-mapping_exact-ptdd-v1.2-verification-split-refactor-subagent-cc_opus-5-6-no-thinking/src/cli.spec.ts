import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

function runCli(stdin: string) {
  const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));
  return spawnSync(process.execPath, ["--import", "tsx", cli], { input: stdin, encoding: "utf8" });
}

describe("claim-office CLI", () => {
  it("CLI reads a scenario from stdin and writes the results as JSON to stdout", () => {
    const scenario = {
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
    };
    const { status, stdout, stderr } = runCli(JSON.stringify(scenario));
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(stdout).toBe('{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}\n');
  });
  it("CLI rejects with non-zero status, a one-line stderr description and empty stdout", () => {
    const { status, stdout, stderr } = runCli(
      JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          {
            op: "claim",
            policy: 0,
            incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] },
          },
        ],
      }),
    );
    expect(status).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toBe("claim-office: Damage amount must not be negative: -200\n");
  });

  describe("validation", () => {
    it("CLI rejects an unknown item type in a quote", () => {
      const { status, stdout, stderr } = runCli(
        JSON.stringify({
          customer: { yearsWithMHPCO: 0 },
          steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
        }),
      );
      expect(status).toBe(1);
      expect(stdout).toBe("");
      expect(stderr).toContain("broomstick");
    });
  });
});
