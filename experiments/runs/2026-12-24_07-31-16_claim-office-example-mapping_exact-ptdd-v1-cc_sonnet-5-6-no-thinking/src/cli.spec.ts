import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const run = (scenario: object) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

describe("claim-office CLI", () => {
  it("reads a quote+claim scenario from stdin and writes results JSON to stdout", () => {
    const { status, stdout } = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("unknown item type: non-zero exit, error on stderr, nothing on stdout", () => {
    const { status, stdout, stderr } = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "sword" }] }, { op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("unknown item type: broomstick");
    expect(stdout).toBe("");
  });
  it("claim for an uninsured item: non-zero exit, error on stderr", () => {
    const { status, stdout, stderr } = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("amulet");
    expect(stdout).toBe("");
  });
  it("claim with amount -200: non-zero exit, error on stderr", () => {
    const { status, stdout, stderr } = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
      ],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("-200");
    expect(stdout).toBe("");
  });
  it("is exposed as the `claim-office` executable", () => {
    const { bin } = JSON.parse(readFileSync("package.json", "utf8"));
    const { status, stdout } = spawnSync(`./${bin["claim-office"]}`, {
      input: JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] }),
      encoding: "utf8",
    });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 5 }] });
  });
});
