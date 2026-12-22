import { describe, expect, it } from "vitest";
import { runScenario } from "./scenario.js";
import type { Scenario } from "./domain/types.js";

const scenario: Scenario = {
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
    {
      op: "claim",
      policy: 0,
      incident: { cause: "spell mishap", damages: [{ itemType: "amulet", amount: 250 }] },
    },
  ],
};

describe("runScenario", () => {
  it("returns one result per step", () => {
    const output = runScenario(scenario);
    expect(output.results).toEqual([
      { premium: 59 },
      { payout: 100, remainingCap: 1100 },
      { payout: 150, remainingCap: 950 },
    ]);
  });

  it("counts the contracts of the customer", () => {
    const output = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "quote", items: [{ type: "amulet" }] },
      ],
    });
    expect(output.results).toEqual([{ premium: 71 }, { premium: 56 }]);
  });

  it("keeps the caps of different policies apart", () => {
    const output = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "potion" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 300 }] } },
        { op: "claim", policy: 1, incident: { cause: "fire", damages: [{ itemType: "potion", amount: 300 }] } },
      ],
    });
    expect(output.results[2]).toEqual({ payout: 200, remainingCap: 1800 });
    expect(output.results[3]).toEqual({ payout: 200, remainingCap: 600 });
  });

  it("classifies damage by the items of the referenced policy", () => {
    const output = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword", enchantment: 9 }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 300 }] } },
      ],
    });
    expect(output.results[1]).toEqual({ payout: 50, remainingCap: 1950 });
  });

  it("fails on an unknown policy reference", () => {
    expect(() =>
      runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "claim", policy: 7, incident: { cause: "fire", damages: [] } }],
      }),
    ).toThrow(/policy/i);
  });
});
