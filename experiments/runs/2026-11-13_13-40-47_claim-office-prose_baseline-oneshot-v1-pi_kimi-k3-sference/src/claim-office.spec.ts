import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { Policy, insuranceSum, quotePremium } from "./claim-office.js";
import { runScenario, Scenario } from "./scenario.js";

const plain = { material: "steel", enchantment: 0, cursed: false };

describe("quotePremium — base premiums", () => {
  it("quotes a plain sword for a new customer (first insurance)", () => {
    // 100 * 1.1 + 5 = 115
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "sword", ...plain }], true)).toBe(115);
  });

  it("quotes each main item type", () => {
    // amulet: 60 * 1.1 + 5 = 71
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "amulet", ...plain }], true)).toBe(71);
    // staff: 80 * 1.1 + 5 = 93
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "staff", ...plain }], true)).toBe(93);
    // potion: 40 * 1.1 + 5 = 49
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "potion", ...plain }], true)).toBe(49);
  });

  it("quotes a single component at 25 G base", () => {
    // 25 * 1.1 + 5 = 32.5 -> 33
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "rune", ...plain }], true)).toBe(33);
  });

  it("applies the building block premium to 3 alike components", () => {
    const items = [
      { type: "rune", ...plain },
      { type: "rune", ...plain },
      { type: "rune", ...plain },
    ];
    // 60 * 1.1 + 5 = 71
    expect(quotePremium({ yearsWithMHPCO: 0 }, items, true)).toBe(71);
  });

  it("only groups alike components into blocks", () => {
    const items = [
      { type: "rune", ...plain },
      { type: "moonstone", ...plain },
      { type: "rune", ...plain },
    ];
    // (25 + 25 + 25) * 1.1 + 5 = 87.5 -> 88
    expect(quotePremium({ yearsWithMHPCO: 0 }, items, true)).toBe(88);
  });

  it("applies blocks per full group of 3, leftovers at regular price", () => {
    const items = Array.from({ length: 7 }, () => ({ type: "rune", ...plain }));
    // (60 + 60 + 25) * 1.1 + 5 = 164.5 -> 165
    expect(quotePremium({ yearsWithMHPCO: 0 }, items, true)).toBe(165);
  });
});

describe("quotePremium — modifiers", () => {
  it("adds a 50 % surcharge for cursed items", () => {
    // 100 * 1.5 * 1.1 + 5 = 170
    expect(
      quotePremium({ yearsWithMHPCO: 0 }, [{ type: "sword", ...plain, cursed: true }], true),
    ).toBe(170);
  });

  it("adds a 30 % surcharge for enchantment >= 5", () => {
    // 100 * 1.3 * 1.1 + 5 = 148
    expect(
      quotePremium({ yearsWithMHPCO: 0 }, [{ type: "sword", ...plain, enchantment: 5 }], true),
    ).toBe(148);
  });

  it("does not surcharge enchantment below 5", () => {
    // 100 * 1.1 + 5 = 115
    expect(
      quotePremium({ yearsWithMHPCO: 0 }, [{ type: "sword", ...plain, enchantment: 4 }], true),
    ).toBe(115);
  });

  it("stacks cursed and enchantment surcharges per item", () => {
    // 100 * 1.5 * 1.3 * 1.1 + 5 = 219.5 -> 220
    expect(
      quotePremium(
        { yearsWithMHPCO: 0 },
        [{ type: "sword", ...plain, cursed: true, enchantment: 7 }],
        true,
      ),
    ).toBe(220);
  });

  it("grants a 20 % loyalty discount for >= 2 years", () => {
    // 100 * 0.8 * 1.1 + 5 = 93
    expect(quotePremium({ yearsWithMHPCO: 2 }, [{ type: "sword", ...plain }], true)).toBe(93);
    // 100 * 0.8 * 0.85 + 5 = 73
    expect(quotePremium({ yearsWithMHPCO: 5 }, [{ type: "sword", ...plain }], false)).toBe(73);
  });

  it("does not grant loyalty discount below 2 years", () => {
    // 100 * 1.1 + 5 = 115
    expect(quotePremium({ yearsWithMHPCO: 1 }, [{ type: "sword", ...plain }], true)).toBe(115);
  });

  it("grants a 15 % discount on contracts after the first", () => {
    // 100 * 0.85 + 5 = 90
    expect(quotePremium({ yearsWithMHPCO: 0 }, [{ type: "sword", ...plain }], false)).toBe(90);
  });

  it("combines all modifiers and rounds up in MHPCO's favor", () => {
    // cursed sword (150) + enchanted staff (104) = 254
    // 254 * 0.8 (loyalty) * 0.85 (repeat) + 5 = 177.72 -> 178
    const items = [
      { type: "sword", ...plain, cursed: true },
      { type: "staff", ...plain, enchantment: 6 },
    ];
    expect(quotePremium({ yearsWithMHPCO: 3 }, items, false)).toBe(178);
  });
});

describe("Policy claims", () => {
  it("applies the 100 G deductible per damage event", () => {
    const policy = new Policy([{ type: "amulet", ...plain }]);
    // 200 - 100 = 100; cap = 1200
    expect(policy.claim([{ itemType: "amulet", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });

  it("never pays below zero when damage is under the deductible", () => {
    const policy = new Policy([{ type: "potion", ...plain }]);
    expect(policy.claim([{ itemType: "potion", amount: 80 }])).toEqual({
      payout: 0,
      remainingCap: 800,
    });
  });

  it("caps the total payout at twice the insurance sum across claims", () => {
    const policy = new Policy([{ type: "sword", ...plain }]); // cap 2000
    expect(policy.claim([{ itemType: "sword", amount: 1600 }])).toEqual({
      payout: 1500,
      remainingCap: 500,
    });
    expect(policy.claim([{ itemType: "sword", amount: 900 }])).toEqual({
      payout: 500,
      remainingCap: 0,
    });
    expect(policy.claim([{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 0,
      remainingCap: 0,
    });
  });

  it("reimburses enchantment >= 8 damage at 50 %", () => {
    const policy = new Policy([{ type: "staff", ...plain, enchantment: 8 }]);
    // 400 * 0.5 - 100 = 100; cap = 1600
    expect(policy.claim([{ itemType: "staff", amount: 400 }])).toEqual({
      payout: 100,
      remainingCap: 1500,
    });
  });

  it("fully reimburses dragon material even with high enchantment", () => {
    const policy = new Policy([
      { type: "staff", material: "dragonbone", enchantment: 9, cursed: false },
    ]);
    // 400 - 100 = 300; cap = 1600
    expect(policy.claim([{ itemType: "staff", amount: 400 }])).toEqual({
      payout: 300,
      remainingCap: 1300,
    });
  });

  it("applies the deductible once per event, not per damage line", () => {
    const policy = new Policy([{ type: "sword", ...plain }]);
    // (300 + 250) - 100 = 450; cap = 2000
    expect(
      policy.claim([
        { itemType: "sword", amount: 300 },
        { itemType: "sword", amount: 250 },
      ]),
    ).toEqual({ payout: 450, remainingCap: 1550 });
  });

  it("computes the insurance sum including components", () => {
    expect(
      insuranceSum([{ type: "sword", ...plain }, { type: "rune", ...plain }, { type: "moonstone", ...plain }]),
    ).toBe(1500);
  });
});

describe("runScenario", () => {
  it("tracks first vs. subsequent quotes for the same customer", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword", ...plain }] },
        { op: "quote", items: [{ type: "sword", ...plain }] },
      ],
    };
    expect(runScenario(scenario)).toEqual({
      results: [{ premium: 115 }, { premium: 90 }],
    });
  });

  it("handles a quote followed by two claims (schema example 2)", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        { op: "claim", policy: 0, incident: { cause: "spell mishap", damages: [{ itemType: "amulet", amount: 250 }] } },
      ],
    };
    // premium: 60 * 0.8 * 1.1 + 5 = 57.8 -> 58; cap = 1200
    // claim 1: 200 - 100 = 100, remaining 1100
    // claim 2: 250 - 100 = 150, remaining 950
    expect(runScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });
});

describe("claim-office CLI", () => {
  it("reads JSON from stdin and writes JSON to stdout", () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 300 }] } },
      ],
    });
    const stdout = execFileSync("bash", ["-c", `echo '${input}' | npx tsx src/cli.ts`], {
      encoding: "utf8",
    });
    // premium: 100 * 1.1 + 5 = 115; claim: 300 - 100 = 200, cap 2000 -> 1800
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 115 }, { payout: 200, remainingCap: 1800 }],
    });
  });
});
