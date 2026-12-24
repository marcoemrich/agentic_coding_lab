import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

function runCli(scenario: unknown) {
  return spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
}

function amuletClaim() {
  const damages = [{ itemType: "amulet", amount: 200 }];
  return { op: "claim", policy: 0, incident: { cause: "fire", damages } };
}

describe("claim-office CLI", () => {
  it("CLI turns a scenario on stdin into results on stdout -- schema example: premium 60 + 6 - 12 + 5 = 59 G, payout 100 G, remaining cap 1100 G", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
        },
        amuletClaim(),
      ],
    });

    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it("CLI exits non-zero with stderr and empty stdout when a later step is invalid", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        amuletClaim(),
      ],
    });

    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("claim-office: Damage not covered by the policy: amulet\n");
  });

  describe("validation", () => {
    it("CLI exits non-zero with stderr and empty stdout for an unknown item type in a quote", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }, { type: "broomstick" }] }],
      });

      expect(status).not.toBe(0);
      expect(stdout).toBe("");
      expect(stderr).toBe("claim-office: Unknown item type: broomstick\n");
    });
  });
});
