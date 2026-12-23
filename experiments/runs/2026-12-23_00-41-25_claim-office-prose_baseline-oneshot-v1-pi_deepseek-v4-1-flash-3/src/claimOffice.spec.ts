import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, quotePremium, insuranceSumOf, processClaim, type Policy } from "./claimOffice.js";

describe("MHPCO claim office", () => {
  it("quotes a basic sword with first-contract surcharge and fee", () => {
    const result = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] }],
    });
    expect(result).toEqual([{ premium: 115 }]);
  });

  it("quotes with loyalty, first-contract, and processing fee", () => {
    const premium = quotePremium(
      [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
      { yearsWithMHPCO: 5 },
      true,
    );
    expect(premium).toBe(58);
  });

  it("applies cursed and high-enchantment surcharges", () => {
    const cursed = quotePremium([{ type: "sword", cursed: true }], { yearsWithMHPCO: 5 }, false);
    expect(cursed).toBe(Math.ceil(100 * 1.5 * 0.8 * 0.85 + 5));
    const enchanted = quotePremium([{ type: "sword", enchantment: 5 }], { yearsWithMHPCO: 5 }, false);
    expect(enchanted).toBe(Math.ceil(100 * 1.3 * 0.8 * 0.85 + 5));
  });

  it("prices a building block of three alike components at 60 G", () => {
    const items = [{ type: "rune" }, { type: "rune" }, { type: "rune" }];
    const premium = quotePremium(items, { yearsWithMHPCO: 5 }, false);
    expect(premium).toBe(Math.ceil(60 * 0.8 * 0.85 + 5));
    expect(insuranceSumOf(items)).toBe(750);
  });

  it("charges components individually beyond complete blocks", () => {
    const items = [{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }];
    const premium = quotePremium(items, { yearsWithMHPCO: 5 }, false);
    expect(premium).toBe(Math.ceil((60 + 25) * 0.8 * 0.85 + 5));
  });

  it("handles claims with deductible and policy cap", () => {
    const policy: Policy = {
      items: [{ type: "amulet" }],
      insuranceSum: 600,
      remainingCap: 1200,
    };
    expect(processClaim(policy, { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] }))
      .toEqual({ payout: 100, remainingCap: 1100 });
    expect(processClaim(policy, { cause: "spell mishap", damages: [{ itemType: "amulet", amount: 250 }] }))
      .toEqual({ payout: 150, remainingCap: 950 });
  });

  it("halves damage for high-enchantment items and fully covers dragon material", () => {
    const policy: Policy = {
      items: [
        { type: "staff", enchantment: 8 },
        { type: "sword", material: "dragon" },
      ],
      insuranceSum: 1800,
      remainingCap: 3600,
    };
    expect(processClaim(policy, {
      cause: "fire",
      damages: [
        { itemType: "staff", amount: 300 },
        { itemType: "sword", amount: 100 },
      ],
    })).toEqual({ payout: 150, remainingCap: 3450 });
  });

  it("does not pay below the deductible and caps payout at remaining cap", () => {
    const policy: Policy = {
      items: [{ type: "sword" }],
      insuranceSum: 1000,
      remainingCap: 50,
    };
    expect(processClaim(policy, { cause: "fire", damages: [{ itemType: "sword", amount: 100 }] }))
      .toEqual({ payout: 0, remainingCap: 50 });
    expect(processClaim(policy, { cause: "fire", damages: [{ itemType: "sword", amount: 1000 }] }))
      .toEqual({ payout: 50, remainingCap: 0 });
  });

  it("runs the example scenario through the CLI", () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        { op: "claim", policy: 0, incident: { cause: "spell mishap", damages: [{ itemType: "amulet", amount: 250 }] } },
      ],
    });
    const proc = spawnSync("npx", ["tsx", "src/cli.ts"], { input, encoding: "utf8" });
    expect(proc.status).toBe(0);
    expect(proc.stderr).toBe("");
    expect(JSON.parse(proc.stdout)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});
