import { describe, expect, it } from "vitest";
import { runScenario } from "./office.js";

describe("claim office", () => {
  it("quotes a first sword for a new customer", () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "sword" }] }],
    });
    expect(r.results).toEqual([{ premium: 115 }]);
  });

  it("applies loyalty, cursed and enchantment surcharges", () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [{ op: "quote", items: [{ type: "sword", cursed: true, enchantment: 5 }] }],
    });
    // 100*1.8 = 180; *(1+0.10-0.20)=162; +5
    expect(r.results).toEqual([{ premium: 167 }]);
  });

  it("prices three alike components as a block", () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [{ op: "quote", items: [{ type: "rune" }, { type: "rune" }, { type: "rune" }] }],
    });
    expect(r.results).toEqual([{ premium: 60 * 0.9 + 5 }]);
  });

  it("processes claims with deductible and cap", () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        { op: "claim", policy: 0, incident: { cause: "x", damages: [{ itemType: "amulet", amount: 5000 }] } },
      ],
    });
    expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(r.results[2]).toEqual({ payout: 1100, remainingCap: 0 });
  });

  it("reimburses highly enchanted items at 50%", () => {
    const r = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "staff", enchantment: 8 }] },
        { op: "claim", policy: 0, incident: { cause: "x", damages: [{ itemType: "staff", amount: 400 }] } },
      ],
    });
    expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1500 });
  });
});
