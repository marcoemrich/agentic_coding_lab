import { describe, expect, it } from "vitest";
import { createPolicy, processClaim } from "./claims.js";
import type { ItemInput, Incident } from "./types.js";

function policy(items: ItemInput[], insuranceSum: number) {
  return createPolicy(insuranceSum, items);
}

function incident(...damages: Array<[string, number]>): Incident {
  return {
    cause: "fire",
    damages: damages.map(([itemType, amount]) => ({ itemType, amount })),
  };
}

describe("processClaim", () => {
  it("pays the damage minus the deductible", () => {
    const result = processClaim(policy([{ type: "sword" }], 1000), incident(["sword", 200]));
    expect(result.payout).toBe(100);
    expect(result.remainingCap).toBe(1900);
  });

  it("pays nothing when the damage is below the deductible", () => {
    const result = processClaim(policy([{ type: "sword" }], 1000), incident(["sword", 50]));
    expect(result.payout).toBe(0);
    expect(result.remainingCap).toBe(2000);
  });

  it("applies the deductible once per damage event", () => {
    const result = processClaim(policy([{ type: "sword" }], 1000), incident(["sword", 200], ["sword", 300]));
    expect(result.payout).toBe(400);
  });

  it("reimburses highly enchanted items only half", () => {
    const result = processClaim(policy([{ type: "sword", enchantment: 9 }], 1000), incident(["sword", 300]));
    expect(result.payout).toBe(50);
  });

  it("reimburses dragon material in full", () => {
    const result = processClaim(
      policy([{ type: "sword", material: "dragonscale", enchantment: 9 }], 1000),
      incident(["sword", 300]),
    );
    expect(result.payout).toBe(200);
  });

  it("rounds a halved reimbursement in the office's favour", () => {
    const result = processClaim(policy([{ type: "sword", enchantment: 9 }], 1000), incident(["sword", 201]));
    expect(result.payout).toBe(0);
  });

  it("caps the payout at twice the insurance sum", () => {
    const result = processClaim(policy([{ type: "sword" }], 1000), incident(["sword", 5000]));
    expect(result.payout).toBe(2000);
    expect(result.remainingCap).toBe(0);
  });

  it("reduces the remaining cap with every payout", () => {
    const p = policy([{ type: "sword" }], 1000);
    const first = processClaim(p, incident(["sword", 300]));
    p.remainingCap = first.remainingCap;
    const second = processClaim(p, incident(["sword", 300]));
    expect(second.payout).toBe(200);
    expect(second.remainingCap).toBe(1600);
  });
});
