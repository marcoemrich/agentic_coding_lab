// @ts-expect-error -- the project does not depend on @types/node
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const runCli = (input: string) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input, encoding: "utf8" });

const scenario = (itemType: string) =>
  JSON.stringify({
    customer: { yearsWithMHPCO: 5 },
    steps: [
      {
        op: "quote",
        items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
      },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType, amount: 200 }] },
      },
    ],
  });

describe("claim-office CLI", () => {
  it("writes the results of the schema example", () => {
    const { status, stdout } = runCli(scenario("amulet"));
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it.each([
    ["an invalid step", scenario("sword")],
    ["malformed JSON", "{"],
  ])("fails without any stdout output on %s", (_name, input) => {
    const { status, stdout, stderr } = runCli(input);
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/^claim-office: ./);
  });
});
