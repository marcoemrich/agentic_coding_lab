import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

const cli = (input: string) => spawnSync("bin/claim-office", { input, encoding: "utf8" });
const amulet = { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] };
const claim = (amount: number) => ({
  op: "claim",
  policy: 0,
  incident: { cause: "fire", damages: [{ itemType: "amulet", amount }] },
});
const scenario = (...steps: unknown[]) => JSON.stringify({ customer: { yearsWithMHPCO: 5 }, steps });

it("answers the schema example", () => {
  const { status, stdout } = cli(scenario(amulet, claim(200)));
  expect(status).toBe(0);
  expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
});

it.each([
  ["an invalid step after a valid one", scenario(amulet, claim(-1))],
  ["malformed JSON", "{"],
])("fails without stdout on %s", (_name, input) => {
  const { status, stdout, stderr } = cli(input);
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).not.toBe("");
});
