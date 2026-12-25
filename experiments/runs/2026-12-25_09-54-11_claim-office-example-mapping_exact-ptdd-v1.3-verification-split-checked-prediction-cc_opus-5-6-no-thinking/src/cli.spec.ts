import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { claim, quote } from "./scenario-builders.spec-helper.js";

const runCli = (scenario: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

const expectRejectedClaim = (message: string, ...damages: [itemType: string, amount: number][]) => {
  const { status, stdout, stderr } = runCli({
    customer: { yearsWithMHPCO: 0 },
    steps: [quote({ type: "sword" }), claim(0, ...damages)],
  });
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).toContain(message);
};

describe("claim-office CLI", () => {
  it("CLI answers the schema example on stdout with premium 59, payout 100, remaining cap 1100", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
        claim(0, ["amulet", 200]),
      ],
    });
    expect(stdout).not.toBe("");
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    expect(status).toBe(0);
  });
  it("CLI exits non-zero with a one-line error on stderr and empty stdout for an unknown quoted item type", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), quote({ type: "broomstick" })],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/^[^\n]*broomstick\n$/);
  });

  describe("validation", () => {
    it("CLI exits non-zero with an error on stderr for an item that is not insured", () => {
      expectRejectedClaim("amulet", ["amulet", 300]);
    });
    it("CLI exits non-zero with an error on stderr for more damages than insured items", () => {
      expectRejectedClaim("sword", ["sword", 500], ["sword", 500]);
    });
    it("CLI exits non-zero with an error on stderr for a negative damage amount", () => {
      expectRejectedClaim("-200", ["sword", -200]);
    });
  });
});
