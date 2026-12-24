import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));
const run = (input: string) => spawnSync("npx", ["tsx", cli], { input, encoding: "utf8" });

it("writes results as JSON", () => {
  const { status, stdout } = run(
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
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    }),
  );
  expect(status).toBe(0);
  expect(JSON.parse(stdout)).toEqual({
    results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
  });
}, 20000);

it.each([
  ["malformed JSON", "{"],
  [
    "a scenario with a valid and an invalid step",
    JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [] },
        { op: "quote", items: [{ type: "broom" }] },
      ],
    }),
  ],
])("fails without stdout on %s", (_name, input) => {
  const { status, stdout, stderr } = run(input);
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).not.toBe("");
}, 20000);
