import { describe, expect, it } from "vitest";
import { processClaim, reimbursementFactor } from "./claims.js";
import { Policy } from "./types.js";

function policy(items: Policy["items"]): Policy {
  const insuranceSum = items.reduce((sum, item) => {
    switch (item.type) {
      case "sword":
        return sum + 1000;
      case "amulet":
        return sum + 600;
      case "staff":
        return sum + 800;
      case "potion":
        return sum + 400;
      default:
        return sum + 250;
    }
  }, 0);
  return { items, insuranceSum, remainingCap: 2 * insuranceSum };
}

describe("reimbursement clauses", () => {
  it("reimburses ordinary items in full", () => {
    expect(reimbursementFactor({ type: "sword", enchantment: 3, material: "steel" })).toBe(1);
  });

  it("reimburses dragon material in full", () => {
    expect(reimbursementFactor({ type: "sword", material: "dragon", enchantment: 3 })).toBe(1);
  });

  it("reimburses highly enchanted items at 50 %", () => {
    expect(reimbursementFactor({ type: "sword", enchantment: 8 })).toBe(0.5);
  });

  it("lets the 50 % clause win over the dragon material clause", () => {
    expect(reimbursementFactor({ type: "sword", material: "dragon", enchantment: 9 })).toBe(0.5);
  });
});

describe("claim processing", () => {
  it("reimburses a regular damage in full, minus the deductible", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });

  it("applies the deductible per damage event", () => {
    const p = policy([
      { type: "sword", material: "steel", enchantment: 3 },
      { type: "amulet", material: "silver", enchantment: 2 },
    ]);
    expect(processClaim(p, [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ]).payout).toBe(600);
  });

  it("reimburses highly enchanted damages at 50 %", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 9 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 1000 }]).payout).toBe(400);
  });

  it("reimburses dragon material damages in full", () => {
    const p = policy([{ type: "sword", material: "dragon", enchantment: 5 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 800 }]).payout).toBe(700);
  });

  it("never pays more than the remaining cap", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 1500 }])).toEqual({
      payout: 1400,
      remainingCap: 600,
    });
    expect(processClaim(p, [{ itemType: "sword", amount: 1500 }])).toEqual({
      payout: 600,
      remainingCap: 0,
    });
  });

  it("rounds the payout down in the MHPCO's favour", () => {
    const p = policy([{ type: "sword", enchantment: 8 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 901 }]).payout).toBe(350);
  });

  it("pays nothing when the damage stays below the deductible", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(processClaim(p, [{ itemType: "sword", amount: 50 }]).payout).toBe(0);
  });

  it("rejects damages for items that are not insured", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(() => processClaim(p, [{ itemType: "amulet", amount: 200 }])).toThrow(/not insured/);
  });

  it("rejects unknown item types in damages", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(() => processClaim(p, [{ itemType: "broomstick", amount: 200 }])).toThrow(
      /unknown item type/,
    );
  });

  it("rejects more damages of a type than the policy covers", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(() =>
      processClaim(p, [
        { itemType: "sword", amount: 100 },
        { itemType: "sword", amount: 100 },
      ]),
    ).toThrow(/more damages/);
  });

  it("rejects negative damage amounts", () => {
    const p = policy([{ type: "sword", material: "steel", enchantment: 3 }]);
    expect(() => processClaim(p, [{ itemType: "sword", amount: -200 }])).toThrow(/negative/);
  });
});
