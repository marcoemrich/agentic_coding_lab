import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

const cli = (input: string) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input, encoding: "utf8" });

const quote = { op: "quote", items: [{ type: "amulet", enchantment: 2 }] };
const claim = (itemType: string) => ({
  op: "claim",
  policy: 0,
  incident: { cause: "fire", damages: [{ itemType, amount: 200 }] },
});
const scenario = (...steps: object[]) =>
  JSON.stringify({ customer: { yearsWithMHPCO: 5 }, steps });

it("writes results to stdout", () => {
  const { status, stdout } = cli(scenario(quote, claim("amulet")));
  expect(status).toBe(0);
  expect(JSON.parse(stdout)).toEqual({
    results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
  });
});

it.each([
  ["an invalid later step", scenario(quote, claim("sword"))],
  ["malformed JSON", "{"],
])("fails without stdout output on %s", (_name, input) => {
  const { status, stdout, stderr } = cli(input);
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).not.toBe("");
});
