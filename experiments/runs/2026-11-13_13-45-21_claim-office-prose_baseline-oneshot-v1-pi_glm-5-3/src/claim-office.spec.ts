import { describe, expect, it } from "vitest";
import {
  createPolicy,
  insuranceSum,
  processClaim,
  processScenario,
  quotePremium,
  type Customer,
  type Item,
} from "./claim-office.js";

const newCustomer: Customer = { yearsWithMHPCO: 0 };
const loyalCustomer: Customer = { yearsWithMHPCO: 5 };

const sword: Item = { type: "sword", material: "steel", enchantment: 3, cursed: false };
const amulet: Item = { type: "amulet", material: "silver", enchantment: 2, cursed: false };

// ---------------------------------------------------------------------------
// Base premiums from the price list
// ---------------------------------------------------------------------------

describe("base premiums", () => {
  it("charges 100 G for a plain sword (plus processing fee)", () => {
    expect(quotePremium([sword], newCustomer, 0)).toBe(115); // 100 +10% +5 fee
  });

  it("charges the price list base for each main item", () => {
    // amulet 60 + potion 40 = 100, +10% first insurance = 110, +5 fee = 115
    const potion: Item = { type: "potion", material: "glass", enchantment: 0, cursed: false };
    expect(quotePremium([amulet, potion], newCustomer, 0)).toBe(115);
  });

  it("charges 25 G base per standalone component", () => {
    const rune: Item = { type: "rune", enchantment: 0, cursed: false };
    // 25 +10% = 27.5 -> 28, +5 fee = 33
    expect(quotePremium([rune], newCustomer, 0)).toBe(33);
  });

  it("charges a building block of 3 alike components 60 G instead of 75 G", () => {
    const runes: Item[] = [1, 2, 3].map(() => ({ type: "rune", enchantment: 0, cursed: false }));
    // 60 +10% = 66, +5 fee = 71
    expect(quotePremium(runes, newCustomer, 0)).toBe(71);
  });

  it("does not bundle unlike components", () => {
    const mixed: Item[] = [
      { type: "rune", enchantment: 0, cursed: false },
      { type: "moonstone", enchantment: 0, cursed: false },
      { type: "rune", enchantment: 0, cursed: false },
    ];
    // 25 + 25 + 25 = 75, +10% = 82.5 -> 83, +5 fee = 88
    expect(quotePremium(mixed, newCustomer, 0)).toBe(88);
  });

  it("bundles 4 alike components into one block plus one leftover", () => {
    const runes: Item[] = [1, 2, 3, 4].map(() => ({ type: "rune", enchantment: 0, cursed: false }));
    // 60 + 25 = 85, +10% = 93.5 -> 94, +5 fee = 99
    expect(quotePremium(runes, newCustomer, 0)).toBe(99);
  });

  it("charges per-customer loyalty discounts only for long-standing customers", () => {
    // plain sword for a loyal customer: 100 -20% = 80, +5 fee = 85
    expect(quotePremium([sword], loyalCustomer, 0)).toBe(85);
  });
});

// ---------------------------------------------------------------------------
// Item-level risk surcharges
// ---------------------------------------------------------------------------

describe("item-level risk surcharges", () => {
  it("adds a 50 % surcharge for cursed items", () => {
    const cursedSword: Item = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    // 100 + 50 = 150, +10% = 165, +5 fee = 170
    expect(quotePremium([cursedSword], newCustomer, 0)).toBe(170);
  });

  it("adds a 30 % surcharge for highly enchanted items (level >= 5)", () => {
    const enchantedSword: Item = { type: "sword", material: "steel", enchantment: 5, cursed: false };
    // 100 + 30 = 130, +10% = 143, +5 fee = 148
    expect(quotePremium([enchantedSword], newCustomer, 0)).toBe(148);
  });

  it("does not apply the enchantment surcharge below level 5", () => {
    const lowSword: Item = { type: "sword", material: "steel", enchantment: 4, cursed: false };
    expect(quotePremium([lowSword], newCustomer, 0)).toBe(115);
  });

  it("stacks cursed and enchantment surcharges on the same item", () => {
    const nasty: Item = { type: "sword", material: "steel", enchantment: 7, cursed: true };
    // 100 + 50 + 30 = 180, +10% = 198, +5 fee = 203
    expect(quotePremium([nasty], newCustomer, 0)).toBe(203);
  });

  it("applies risk surcharges to the bundled component share", () => {
    const cursedRunes: Item[] = [1, 2, 3].map(() => ({ type: "rune", enchantment: 0, cursed: true }));
    // 60 + 3 * ceil(20 * 0.5) = 60 + 30 = 90, +10% = 99, +5 fee = 104
    expect(quotePremium(cursedRunes, newCustomer, 0)).toBe(104);
  });
});

// ---------------------------------------------------------------------------
// Global modifiers
// ---------------------------------------------------------------------------

describe("global modifiers", () => {
  it("gives long-standing customers a 20 % loyalty discount", () => {
    const twoYears: Customer = { yearsWithMHPCO: 2 };
    // 100 - 20 = 80, +5 fee = 85
    expect(quotePremium([sword], twoYears, 0)).toBe(85);
  });

  it("charges a 10 % initial assessment surcharge for a first insurance", () => {
    // 100 + 10 = 110, +5 fee = 115
    expect(quotePremium([sword], newCustomer, 0)).toBe(115);
  });

  it("waives the initial assessment surcharge for long-standing customers", () => {
    const twoYears: Customer = { yearsWithMHPCO: 2 };
    // 100 -20% = 80, no initial assessment, +5 fee = 85
    expect(quotePremium([sword], twoYears, 0)).toBe(85);
  });

  it("gives a 15 % discount on each contract after the first", () => {
    // second contract, new customer: 100 -15% = 85, +5 fee = 90
    expect(quotePremium([sword], newCustomer, 1)).toBe(90);
  });

  it("applies loyalty and contract discounts together", () => {
    // second contract, loyal customer: 100 -20% = 80, -15% = 68, +5 fee = 73
    expect(quotePremium([sword], loyalCustomer, 1)).toBe(73);
  });

  it("adds a 5 G processing fee to every premium", () => {
    // loyal, first contract: 100 -20% = 80, +5 fee = 85
    expect(quotePremium([sword], loyalCustomer, 0)).toBe(85);
  });

  it("rounds in the MHPCO's favor", () => {
    // three moonstones for a loyal customer: 60 -20% = 48 -> 48, +5 fee = 53
    const moonstones: Item[] = [1, 2, 3].map(() => ({ type: "moonstone", enchantment: 0, cursed: false }));
    expect(quotePremium(moonstones, loyalCustomer, 0)).toBe(53);
  });
});

// ---------------------------------------------------------------------------
// Insurance sums and caps
// ---------------------------------------------------------------------------

describe("insurance sums", () => {
  it("values items according to the price list", () => {
    expect(insuranceSum([sword, amulet])).toBe(1600);
  });

  it("values components at 250 G each", () => {
    expect(insuranceSum([{ type: "rune" }, { type: "moonstone" }])).toBe(500);
  });

  it("caps the total payout per policy at twice the insurance sum", () => {
    const policy = createPolicy([amulet]); // sum 600, cap 1200
    const r1 = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 1000 }],
    });
    expect(r1).toEqual({ payout: 900, remainingCap: 300 });
    const r2 = processClaim(policy, {
      cause: "flood",
      damages: [{ itemType: "amulet", amount: 1000 }],
    });
    expect(r2).toEqual({ payout: 300, remainingCap: 0 });
    const r3 = processClaim(policy, {
      cause: "theft",
      damages: [{ itemType: "amulet", amount: 1000 }],
    });
    expect(r3).toEqual({ payout: 0, remainingCap: 0 });
  });
});

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

describe("claims", () => {
  it("applies a 100 G deductible per damage event", () => {
    const policy = createPolicy([amulet]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 200 }],
    });
    expect(result).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("never pays out a negative amount", () => {
    const policy = createPolicy([amulet]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 50 }],
    });
    expect(result).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it("deducts the deductible once per damage event, not per damage", () => {
    const policy = createPolicy([sword, amulet]);
    // 200 + 150 = 350 - 100 = 250
    const result = processClaim(policy, {
      cause: "fire",
      damages: [
        { itemType: "sword", amount: 200 },
        { itemType: "amulet", amount: 150 },
      ],
    });
    expect(result).toEqual({ payout: 250, remainingCap: 2950 });
  });

  it("reimburses highly enchanted items (level >= 8) at 50 %", () => {
    const staffOfPower: Item = { type: "staff", material: "wood", enchantment: 8, cursed: false };
    const policy = createPolicy([staffOfPower]);
    // 400 * 50 % = 200 - 100 deductible = 100
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "staff", amount: 400 }],
    });
    expect(result).toEqual({ payout: 100, remainingCap: 1500 });
  });

  it("reimburses items below enchantment level 8 fully", () => {
    const staffOfMinorPower: Item = { type: "staff", material: "wood", enchantment: 7, cursed: false };
    const policy = createPolicy([staffOfMinorPower]);
    // 400 - 100 = 300
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "staff", amount: 400 }],
    });
    expect(result).toEqual({ payout: 300, remainingCap: 1300 });
  });

  it("reimburses dragon material fully regardless of enchantment", () => {
    const dragonStaff: Item = { type: "staff", material: "dragonbone", enchantment: 9, cursed: false };
    const policy = createPolicy([dragonStaff]);
    // 500 - 100 = 400
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "staff", amount: 500 }],
    });
    expect(result).toEqual({ payout: 400, remainingCap: 1200 });
  });

  it("rounds payouts down (in the MHPCO's favor)", () => {
    const dragonAmulet: Item = { type: "amulet", material: "dragonscale", enchantment: 0, cursed: false };
    const policy = createPolicy([dragonAmulet]);
    // 251 * 100 % = 251 - 100 = 151
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 251 }],
    });
    expect(result.payout).toBe(151);
  });

  it("pays nothing for damage to an item that is not on the policy", () => {
    const policy = createPolicy([amulet]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "sword", amount: 500 }],
    });
    expect(result).toEqual({ payout: 0, remainingCap: 1200 });
  });
});

// ---------------------------------------------------------------------------
// Scenario processing (the CLI contract)
// ---------------------------------------------------------------------------

describe("processScenario", () => {
  it("handles a quote-only scenario", () => {
    const output = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(output).toEqual({ results: [{ premium: 115 }] });
  });

  it("handles a quote followed by two claims", () => {
    const output = processScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [amulet] },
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
    });
    expect(output).toEqual({
      results: [{ premium: 53 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });

  it("tracks contracts across multiple quotes for the same customer", () => {
    const output = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [sword] },
        { op: "quote", items: [sword] },
      ],
    });
    // first: 115 (see above); second: 100 -15% = 85, +5 fee = 90
    expect(output).toEqual({ results: [{ premium: 115 }, { premium: 90 }] });
  });

  it("resolves claim policy references to the quote step index", () => {
    const output = processScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: "quote", items: [sword] },
        { op: "quote", items: [amulet] },
        {
          op: "claim",
          policy: 1,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 300 }] },
        },
      ],
    });
    expect(output.results[2]).toEqual({ payout: 200, remainingCap: 1000 });
  });

  it("throws for claims on unknown policies", () => {
    expect(() =>
      processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          {
            op: "claim",
            policy: 7,
            incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 300 }] },
          },
        ],
      }),
    ).toThrow(/unknown policy/);
  });
});
