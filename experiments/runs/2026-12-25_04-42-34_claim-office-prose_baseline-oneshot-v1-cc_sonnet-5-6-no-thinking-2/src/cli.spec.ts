import { execFileSync } from "node:child_process";

const run = (input: unknown) =>
  JSON.parse(execFileSync("bin/claim-office", { input: JSON.stringify(input) }).toString());

describe("claim-office", () => {
  it("processes a quote followed by claims", () => {
    const claim = (amount: number) => ({
      op: "claim",
      policy: 0,
      incident: { cause: "fire", damages: [{ itemType: "amulet", amount }] },
    });
    const output = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [{ op: "quote", items: [{ type: "amulet" }] }, claim(200), claim(250)],
    });
    expect(output).toEqual({
      results: [
        { premium: 59 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});
