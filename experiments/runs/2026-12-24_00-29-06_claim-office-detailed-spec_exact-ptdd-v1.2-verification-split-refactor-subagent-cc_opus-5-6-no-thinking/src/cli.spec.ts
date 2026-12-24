import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function runCli(stdin: string) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: stdin,
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

describe("Claim Office CLI", () => {
  it("CLI answers the schema example from stdin on stdout -- premium 59, payout 100, remaining cap 1100", () => {
    const { status, stdout } = runCli(`{
      "customer": {"yearsWithMHPCO": 5},
      "steps": [
        {
          "op": "quote",
          "items": [
            {"type": "amulet", "material": "silver", "enchantment": 2, "cursed": false}
          ]
        },
        {
          "op": "claim",
          "policy": 0,
          "incident": {
            "cause": "fire",
            "damages": [
              {"itemType": "amulet", "amount": 200}
            ]
          }
        }
      ]
    }`);

    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
    expect(status).toBe(0);
  });
  it("CLI reports invalid input with a non-zero status, the error description on stderr and an empty stdout", () => {
    const result = runCli(`{
      "customer": {"yearsWithMHPCO": 0},
      "steps": [{"op": "quote", "items": [{"type": "broomstick"}]}]
    }`);

    expect(result).toEqual({
      status: 1,
      stdout: "",
      stderr: "Unknown item type: broomstick\n",
    });
  });
  it("is exposed as the executable claim-office", () => {
    const { bin } = JSON.parse(readFileSync("package.json", "utf8"));

    const { status, stdout } = spawnSync(`./${bin?.["claim-office"]}`, {
      input: '{"customer": {"yearsWithMHPCO": 0}, "steps": [{"op": "quote", "items": []}]}',
      encoding: "utf8",
    });

    expect({ status, stdout }).toEqual({ status: 0, stdout: '{"results":[{"premium":5}]}\n' });
  });

  describe("validation", () => {
    it("CLI writes no results for the valid steps before an invalid claim", () => {
      const result = runCli(`{
        "customer": {"yearsWithMHPCO": 0},
        "steps": [
          {"op": "quote", "items": [{"type": "sword"}]},
          {
            "op": "claim",
            "policy": 0,
            "incident": {"cause": "fire", "damages": [{"itemType": "amulet", "amount": 200}]}
          }
        ]
      }`);

      expect(result).toEqual({
        status: 1,
        stdout: "",
        stderr: "Damage not covered by the policy: amulet\n",
      });
    });
    it("CLI reports malformed JSON with a non-zero status and an empty stdout", () => {
      const { status, stdout, stderr } = runCli("{ not json");

      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).not.toBe("");
    });
  });
});
