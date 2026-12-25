import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const runCli = (scenario: object) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });
const expectRejection = (scenario: object, message: RegExp) => {
  const run = runCli(scenario);
  expect(run.status).not.toBe(0);
  expect(run.stderr).toMatch(message);
  expect(run.stdout).toBe("");
};

describe("claim-office CLI", () => {
  it("reads a scenario from stdin and writes results to stdout", () => {
    const items = [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }];
    const incident = { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] };
    const run = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [{ op: "quote", items }, { op: "claim", policy: 0, incident }],
    });
    expect(run.status).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("unknown quote item type -> non-zero exit, stderr message, empty stdout", () => {
    const steps = [{ op: "quote", items: [{ type: "broomstick" }] }];
    expectRejection({ customer: { yearsWithMHPCO: 0 }, steps }, /Unknown item type: broomstick/);
  });
  it("claim for an uninsured item -> non-zero exit, stderr message, empty stdout", () => {
    const incident = { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] };
    const steps = [{ op: "quote", items: [{ type: "sword" }] }, { op: "claim", policy: 0, incident }];
    expectRejection({ customer: { yearsWithMHPCO: 0 }, steps }, /not covered.*amulet/);
  });
  it("negative damage amount -> non-zero exit, stderr message, empty stdout", () => {
    const incident = { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] };
    const steps = [{ op: "quote", items: [{ type: "sword" }] }, { op: "claim", policy: 0, incident }];
    expectRejection({ customer: { yearsWithMHPCO: 0 }, steps }, /must not be negative: -200/);
  });
  it("package exposes the claim-office executable", () => {
    const { bin } = JSON.parse(readFileSync("package.json", "utf8"));
    const input = JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] });
    const run = spawnSync(`./${bin["claim-office"]}`, { input, encoding: "utf8" });
    expect(run.status).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual({ results: [{ premium: 5 }] });
  });
});
