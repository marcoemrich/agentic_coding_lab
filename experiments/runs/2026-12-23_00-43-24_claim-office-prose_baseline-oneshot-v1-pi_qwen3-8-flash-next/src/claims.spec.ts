import { describe, expect, it } from "vitest";
import { createPolicy, processClaim, type Policy } from "./claims";
import { insuranceSum } from "./pricing";
import type { Incident, ItemInput } from "./types";

function item(type: string, overrides: Partial<ItemInput> = {}): ItemInput {
  return { type, ...overrides };
}

function incident(damages: Incident["damages"]): Incident {
  return { cause: "test event", damages };
}

function amuletPolicy(extra: Partial<ItemInput> = {}): Policy {
  const items = [item("amulet", extra)];
  return createPolicy(items, insuranceSum(items));
}

describe("policy cap", () => {
  it("caps the payout at twice the insurance sum", () => {
    // amulet insured at 600 G => cap 1200 G
    expect(amuletPolicy().remainingCap).toBe(1200);
  });
});

describe("claim payout", () => {
  it("reimburses ordinary damage in full minus the deductible", () => {
    const policy = amuletPolicy({ material: "silver", enchantment: 2 });
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 200 }]),
    );
    expect(outcome).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("reimburses damage to highly enchanted items at 50 %", () => {
    const policy = amuletPolicy({ enchantment: 8 });
    // 300 * 0.5 = 150, minus the 100 G deductible => 50
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 300 }]),
    );
    expect(outcome).toEqual({ payout: 50, remainingCap: 1150 });
  });

  it("does not surcharge enchantment level 7 on claims", () => {
    const policy = amuletPolicy({ enchantment: 7 });
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 300 }]),
    );
    expect(outcome.payout).toBe(200);
  });

  it("rounds the 50 % reimbursement down in the MHPCO's favour", () => {
    const policy = amuletPolicy({ enchantment: 9 });
    // 251 * 0.5 = 125.5 -> 125, minus deductible => 25
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 251 }]),
    );
    expect(outcome.payout).toBe(25);
  });

  it("reimburses dragon-material damage in full", () => {
    const policy = amuletPolicy({ material: "dragonhide", enchantment: 2 });
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 200 }]),
    );
    expect(outcome).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("lets dragon material outrank the enchantment rule", () => {
    const policy = amuletPolicy({ material: "dragon scale", enchantment: 10 });
    // fully reimbursed: 250 - 100 => 150
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 250 }]),
    );
    expect(outcome.payout).toBe(150);
  });

  it("applies the deductible once per damage event", () => {
    const policy = amuletPolicy();
    const damages = [
      { itemType: "amulet", amount: 150 },
      { itemType: "amulet", amount: 150 },
    ];
    // 300 reimbursable, a single deductible of 100
    expect(processClaim(policy, incident(damages)).payout).toBe(200);
  });

  it("pays nothing when the deductible swallows the damage", () => {
    const policy = amuletPolicy();
    const outcome = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 60 }]),
    );
    expect(outcome).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it("pays nothing when the incident lists no damages", () => {
    const outcome = processClaim(amuletPolicy(), incident([]));
    expect(outcome).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it("treats damage to unknown item types as ordinary damage", () => {
    const policy = amuletPolicy();
    const outcome = processClaim(
      policy,
      incident([{ itemType: "scroll", amount: 200 }]),
    );
    expect(outcome).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("checks the properties of the insured item that was damaged", () => {
    const items = [item("sword", { enchantment: 9 }), item("amulet")];
    const policy = createPolicy(items, insuranceSum(items));
    // sword: 400 * 0.5 = 200, minus deductible => 100
    const swordClaim = processClaim(
      policy,
      incident([{ itemType: "sword", amount: 400 }]),
    );
    expect(swordClaim.payout).toBe(100);
    // amulet: ordinary damage, 400 - 100 => 300
    const amuletClaim = processClaim(
      policy,
      incident([{ itemType: "amulet", amount: 400 }]),
    );
    expect(amuletClaim.payout).toBe(300);
  });

  it("limits each payout to the remaining cap and tracks it", () => {
    // potion insured at 400 G => cap 800 G
    const potionItems = [item("potion")];
    const policy = createPolicy(potionItems, insuranceSum(potionItems));
    const first = processClaim(
      policy,
      incident([{ itemType: "potion", amount: 700 }]),
    );
    expect(first).toEqual({ payout: 600, remainingCap: 200 });
    const second = processClaim(
      policy,
      incident([{ itemType: "potion", amount: 700 }]),
    );
    expect(second).toEqual({ payout: 200, remainingCap: 0 });
    const third = processClaim(
      policy,
      incident([{ itemType: "potion", amount: 700 }]),
    );
    expect(third).toEqual({ payout: 0, remainingCap: 0 });
  });
});