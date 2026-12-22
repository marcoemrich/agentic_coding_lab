import { describe, expect, it } from "vitest";
import {
  createPolicy,
  insuranceSum,
  processClaim,
  processScenario,
  quotePremium,
  reimbursementRate,
  type Customer,
  type Item,
  type Scenario,
} from "./claimOffice.js";

const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };
const LOYAL_CUSTOMER: Customer = { yearsWithMHPCO: 5 };

const item = (
  type: string,
  overrides: Partial<Item> = {},
): Item => ({ type, material: "steel", enchantment: 0, cursed: false, ...overrides });

describe("quotePremium — base price list", () => {
  it("prices a sword at base 100 G", () => {
    // 100 * 1.1 first-insurance surcharge = 110, + 5 fee
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 1)).toBe(115);
  });

  it("prices an amulet at base 60 G", () => {
    // 60 * 1.1 = 66 + 5
    expect(quotePremium(NEW_CUSTOMER, [item("amulet")], 1)).toBe(71);
  });

  it("prices a staff at base 80 G", () => {
    // 80 * 1.1 = 88 + 5
    expect(quotePremium(NEW_CUSTOMER, [item("staff")], 1)).toBe(93);
  });

  it("prices a potion at base 40 G", () => {
    // 40 * 1.1 = 44 + 5
    expect(quotePremium(NEW_CUSTOMER, [item("potion")], 1)).toBe(49);
  });

  it("prices a single component at base 25 G", () => {
    // 25 * 1.1 = 27.5, rounded up to 28 (MHPCO's favor), + 5
    expect(quotePremium(NEW_CUSTOMER, [item("rune")], 1)).toBe(33);
    expect(quotePremium(NEW_CUSTOMER, [item("moonstone")], 1)).toBe(33);
  });

  it("sums several main items", () => {
    // (100 + 60) * 1.1 = 176 + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword"), item("amulet")], 1),
    ).toBe(181);
  });

  it("adds the 5 G processing fee even for an empty quote", () => {
    expect(quotePremium(NEW_CUSTOMER, [], 1)).toBe(5);
  });
});

describe("quotePremium — component bundles", () => {
  it("prices 3 alike components as a bundle at base 60 G", () => {
    // 60 * 1.1 = 66 + 5
    const runes = [item("rune"), item("rune"), item("rune")];
    expect(quotePremium(NEW_CUSTOMER, runes, 1)).toBe(71);
  });

  it("does not bundle 3 unlike components", () => {
    // (25 + 25 + 25) * 1.1 = 82.5 -> 83 + 5
    const mixed = [item("rune"), item("moonstone"), item("rune")];
    expect(quotePremium(NEW_CUSTOMER, mixed, 1)).toBe(88);
  });

  it("prices 4 alike components as one bundle plus one single", () => {
    // (60 + 25) * 1.1 = 93.5 -> 94 + 5
    const runes = Array.from({ length: 4 }, () => item("rune"));
    expect(quotePremium(NEW_CUSTOMER, runes, 1)).toBe(99);
  });

  it("prices 6 alike components as two bundles", () => {
    // (60 + 60) * 1.1 = 132 + 5
    const stones = Array.from({ length: 6 }, () => item("moonstone"));
    expect(quotePremium(NEW_CUSTOMER, stones, 1)).toBe(137);
  });

  it("bundles runes and moonstones separately", () => {
    // (60 + 60) * 1.1 = 132 + 5
    const items = [
      ...Array.from({ length: 3 }, () => item("rune")),
      ...Array.from({ length: 3 }, () => item("moonstone")),
    ];
    expect(quotePremium(NEW_CUSTOMER, items, 1)).toBe(137);
  });
});

describe("quotePremium — risk surcharges", () => {
  it("adds a 50 % surcharge for cursed items", () => {
    // 100 * 1.5 * 1.1 = 165 + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { cursed: true })], 1),
    ).toBe(170);
  });

  it("adds a 30 % surcharge for enchantment level >= 5", () => {
    // 100 * 1.3 * 1.1 = 143 + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { enchantment: 5 })], 1),
    ).toBe(148);
  });

  it("does not add the enchantment surcharge below level 5", () => {
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { enchantment: 4 })], 1),
    ).toBe(115);
  });

  it("stacks cursed and high-enchantment surcharges", () => {
    // 100 * 1.5 * 1.3 * 1.1 = 214.5 -> 215 + 5
    expect(
      quotePremium(
        NEW_CUSTOMER,
        [item("sword", { cursed: true, enchantment: 7 })],
        1,
      ),
    ).toBe(220);
  });

  it("applies surcharges only to the affected items", () => {
    // (150 + 60) * 1.1 = 231 + 5
    expect(
      quotePremium(
        NEW_CUSTOMER,
        [item("sword", { cursed: true }), item("amulet")],
        1,
      ),
    ).toBe(236);
  });
});

describe("quotePremium — customer modifiers", () => {
  it("grants a 20 % loyalty discount for >= 2 years", () => {
    // 100 * 0.8 * 1.1 = 88 + 5
    const twoYears: Customer = { yearsWithMHPCO: 2 };
    expect(quotePremium(twoYears, [item("sword")], 1)).toBe(93);
  });

  it("does not grant the loyalty discount below 2 years", () => {
    const oneYear: Customer = { yearsWithMHPCO: 1 };
    expect(quotePremium(oneYear, [item("sword")], 1)).toBe(115);
  });

  it("charges a 10 % first-insurance surcharge on the first contract", () => {
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 1)).toBe(115);
  });

  it("grants a 15 % discount on each contract after the first", () => {
    // 100 * 0.85 = 85 + 5
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 2)).toBe(90);
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 3)).toBe(90);
  });

  it("combines loyalty discount and repeat-contract discount", () => {
    // 100 * 0.8 * 0.85 = 68 + 5
    expect(quotePremium(LOYAL_CUSTOMER, [item("sword")], 2)).toBe(73);
  });

  it("combines loyalty discount with first-insurance surcharge", () => {
    // 60 * 0.8 * 1.1 = 52.8 -> 53 + 5
    expect(quotePremium(LOYAL_CUSTOMER, [item("amulet")], 1)).toBe(58);
  });

  it("rounds to whole G in the MHPCO's favor", () => {
    // 25 * 1.3 * 1.1 = 35.75 -> 36 + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("rune", { enchantment: 5 })], 1),
    ).toBe(41);
  });
});

describe("insuranceSum", () => {
  it("sums the insurance values of main items", () => {
    expect(insuranceSum([item("sword"), item("amulet")])).toBe(1600);
  });

  it("counts components at 250 G each, bundles do not reduce the value", () => {
    expect(insuranceSum(Array.from({ length: 3 }, () => item("rune")))).toBe(
      750,
    );
  });
});

describe("claims — reimbursement rates", () => {
  it("reimburses normal damage fully", () => {
    const policy = createPolicy([item("sword", { enchantment: 3 })]);
    expect(reimbursementRate(policy, "sword")).toBe(1);
  });

  it("reimburses damage to enchantment >= 8 items at 50 %", () => {
    const policy = createPolicy([item("sword", { enchantment: 8 })]);
    expect(reimbursementRate(policy, "sword")).toBe(0.5);
  });

  it("does not apply the 50 % rule below enchantment 8", () => {
    const policy = createPolicy([item("sword", { enchantment: 7 })]);
    expect(reimbursementRate(policy, "sword")).toBe(1);
  });

  it("reimburses dragon-material items fully even when highly enchanted", () => {
    const policy = createPolicy([
      item("sword", { material: "dragon", enchantment: 9 }),
    ]);
    expect(reimbursementRate(policy, "sword")).toBe(1);
  });
});

describe("claims — deductible and payouts", () => {
  it("subtracts the 100 G deductible per damage event", () => {
    const policy = createPolicy([item("amulet")]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 200 }],
    });
    expect(result.payout).toBe(100);
    expect(result.remainingCap).toBe(1100);
  });

  it("pays nothing when the damage does not exceed the deductible", () => {
    const policy = createPolicy([item("amulet")]);
    const result = processClaim(policy, {
      cause: "scratch",
      damages: [{ itemType: "amulet", amount: 80 }],
    });
    expect(result.payout).toBe(0);
    expect(result.remainingCap).toBe(1200);
  });

  it("applies the deductible only once per event with several damages", () => {
    const policy = createPolicy([item("sword"), item("amulet")]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [
        { itemType: "sword", amount: 120 },
        { itemType: "amulet", amount: 80 },
      ],
    });
    // (120 + 80) - 100 = 100
    expect(result.payout).toBe(100);
  });

  it("reimburses enchantment >= 8 damage at 50 % before the deductible", () => {
    const policy = createPolicy([item("sword", { enchantment: 8 })]);
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "sword", amount: 300 }],
    });
    // 300 * 0.5 = 150, - 100 = 50
    expect(result.payout).toBe(50);
  });

  it("reimburses dragon-material damage fully", () => {
    const policy = createPolicy([item("sword", { material: "dragon" })]);
    const result = processClaim(policy, {
      cause: "dragon bite",
      damages: [{ itemType: "sword", amount: 300 }],
    });
    expect(result.payout).toBe(200);
  });
});

describe("claims — payout cap", () => {
  it("caps the total payout per policy at twice the insurance sum", () => {
    const policy = createPolicy([item("sword")]); // cap 2000
    const result = processClaim(policy, {
      cause: "catastrophe",
      damages: [{ itemType: "sword", amount: 3000 }],
    });
    expect(result.payout).toBe(2000);
    expect(result.remainingCap).toBe(0);
  });

  it("tracks the remaining cap across several claims", () => {
    const policy = createPolicy([item("amulet")]); // cap 1200
    const first = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "amulet", amount: 200 }],
    });
    expect(first).toEqual({ payout: 100, remainingCap: 1100 });

    const second = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "amulet", amount: 250 }],
    });
    expect(second).toEqual({ payout: 150, remainingCap: 950 });
  });

  it("pays nothing once the cap is exhausted", () => {
    const policy = createPolicy([item("sword")]); // cap 2000
    processClaim(policy, {
      cause: "catastrophe",
      damages: [{ itemType: "sword", amount: 5000 }],
    });
    const result = processClaim(policy, {
      cause: "aftermath",
      damages: [{ itemType: "sword", amount: 500 }],
    });
    expect(result.payout).toBe(0);
    expect(result.remainingCap).toBe(0);
  });
});

describe("processScenario", () => {
  it("handles a quote-only scenario (schema example 1)", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
          ],
        },
      ],
    };
    expect(processScenario(scenario)).toEqual({
      results: [{ premium: 115 }],
    });
  });

  it("handles a quote followed by two claims (schema example 2)", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [
            {
              type: "amulet",
              material: "silver",
              enchantment: 2,
              cursed: false,
            },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "spell mishap",
            damages: [{ itemType: "amulet", amount: 250 }],
          },
        },
      ],
    };
    expect(processScenario(scenario)).toEqual({
      results: [
        // 60 * 0.8 loyalty * 1.1 first = 52.8 -> 53 + 5
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it("numbers contracts across quote steps", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [item("sword")] },
        { op: "quote", items: [item("sword")] },
      ],
    };
    expect(processScenario(scenario)).toEqual({
      results: [{ premium: 115 }, { premium: 90 }],
    });
  });

  it("keeps caps of different policies separate", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [item("sword")] }, // cap 2000
        { op: "quote", items: [item("potion")] }, // cap 800
        {
          op: "claim",
          policy: 1,
          incident: {
            cause: "spilled",
            damages: [{ itemType: "potion", amount: 900 }],
          },
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "fire",
            damages: [{ itemType: "sword", amount: 300 }],
          },
        },
      ],
    };
    expect(processScenario(scenario)).toEqual({
      results: [
        { premium: 115 },
        { premium: 39 },
        // potion claim: 900 - 100 = 800, exactly the cap
        { payout: 800, remainingCap: 0 },
        { payout: 200, remainingCap: 1800 },
      ],
    });
  });

  it("throws for a claim referencing an unknown policy", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [] },
        },
      ],
    };
    expect(() => processScenario(scenario)).toThrow(/unknown policy/i);
  });
});
