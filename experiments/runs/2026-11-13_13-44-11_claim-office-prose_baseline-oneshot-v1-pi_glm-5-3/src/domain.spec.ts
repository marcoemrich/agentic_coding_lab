import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  createPolicy,
  processClaim,
  quotePremium,
  runScenario,
} from "./domain.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function runCli(scenario: unknown) {
  const script = path.join(root, "claim-office");
  const { stdout } = spawnSync(script, {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return JSON.parse(stdout);
}

// --------------------------------------------------------------- quoting ---

describe("quote: base premiums", () => {
  // Not the first insurance (an earlier contract was signed), no
  // loyalty: base premium with the 15 % repeat-contract discount.
  const ctx = (contracts = 1, years = 0) => ({
    customer: { yearsWithMHPCO: years },
    contractsSigned: contracts,
  });

  it("prices a single plain sword", () => {
    // 100 * 0.85 + 5 = 90
    expect(
      quotePremium([{ type: "sword", material: "steel" }], ctx())
    ).toBe(90);
  });

  it("prices each main item type", () => {
    expect(quotePremium([{ type: "amulet" }], ctx())).toBe(56); // 60*0.85+5
    expect(quotePremium([{ type: "staff" }], ctx())).toBe(73); // 80*0.85+5
    expect(quotePremium([{ type: "potion" }], ctx())).toBe(39); // 40*0.85+5
  });

  it("prices a single component at 25 G + fee", () => {
    expect(quotePremium([{ type: "rune" }], ctx())).toBe(27); // 25*0.85+5
    expect(quotePremium([{ type: "moonstone" }], ctx())).toBe(27);
  });

  it("prices a building block of 3 alike components at 60 G + fee", () => {
    expect(
      quotePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }], ctx())
    ).toBe(56); // 60*0.85+5
  });

  it("prices 4 alike components as one block plus one single", () => {
    // (60 + 25) * 0.85 + 5 = 78.25 -> 78 + 5 = 83? -> see below
    expect(
      quotePremium(
        [{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }],
        ctx()
      )
    ).toBe(78); // 85*0.85=72.25 -> 73 + 5 = 78
  });

  it("mixes main items and components", () => {
    // (100 + 60) * 0.85 = 136 + 5 = 141
    expect(
      quotePremium(
        [
          { type: "sword" },
          { type: "moonstone" },
          { type: "moonstone" },
          { type: "moonstone" },
        ],
        ctx()
      )
    ).toBe(141);
  });

  it("blocks must be of alike components", () => {
    // 2 runes + 1 moonstone: no block, 3 x 25 = 75 * 0.85 = 63.75 -> 64 + 5
    expect(
      quotePremium(
        [{ type: "rune" }, { type: "rune" }, { type: "moonstone" }],
        ctx()
      )
    ).toBe(69);
  });
});

describe("quote: modifiers", () => {
  const ctx = (contracts = 1, years = 0) => ({
    customer: { yearsWithMHPCO: years },
    contractsSigned: contracts,
  });

  it("adds a 50 % surcharge for cursed items", () => {
    // 100 * 1.5 * 0.85 = 127.5 -> 128 + 5 = 133
    expect(
      quotePremium([{ type: "sword", cursed: true }], ctx())
    ).toBe(133);
  });

  it("adds a 30 % surcharge for enchantment level >= 5", () => {
    // 100 * 1.3 * 0.85 = 110.5 -> 111 + 5 = 116
    expect(quotePremium([{ type: "sword", enchantment: 5 }], ctx())).toBe(116);
    expect(quotePremium([{ type: "sword", enchantment: 4 }], ctx())).toBe(90);
  });

  it("stacks cursed and high enchantment surcharges", () => {
    // 100 * 1.8 * 0.85 = 153 + 5 = 158
    expect(
      quotePremium([{ type: "sword", enchantment: 6, cursed: true }], ctx())
    ).toBe(158);
  });

  it("applies the loyalty discount for customers of >= 2 years", () => {
    // 100 * 0.8 * 0.85 + 5 = 73
    expect(quotePremium([{ type: "sword" }], ctx(1, 2))).toBe(73);
    // one year is not long-standing (but past the first insurance)
    expect(quotePremium([{ type: "sword" }], ctx(1, 1))).toBe(90);
  });

  it("applies the initial assessment surcharge only on the first insurance", () => {
    // Brand-new customer, first contract: 100 * 1.1 + 5 = 115
    expect(quotePremium([{ type: "sword" }], ctx(0, 0))).toBe(115);
    // A customer with >= 1 year of business is past the first insurance,
    // even without earlier contracts in the scenario: 100 * 0.85 + 5 = 90
    expect(quotePremium([{ type: "sword" }], ctx(0, 1))).toBe(90);
  });

  it("applies the repeat contract discount to each contract after the first", () => {
    expect(quotePremium([{ type: "sword" }], ctx(1, 0))).toBe(90);
    expect(quotePremium([{ type: "sword" }], ctx(2, 0))).toBe(90);
  });

  it("rounds to whole G in the MHPCO's favor", () => {
    // Loyal repeat customer: amulet 60 * 0.8 * 0.85 = 40.8 -> 41; + 5 = 46
    expect(
      quotePremium([{ type: "amulet" }], {
        customer: { yearsWithMHPCO: 2 },
        contractsSigned: 0,
      })
    ).toBe(46);
  });

  it("charges the surcharge on the special block premium too", () => {
    // 3 cursed runes: block 60 + 3 * 25 * 0.5 = 97.5 -> 98 * 0.85 = 83.3
    // -> 84 + 5 = 89? No: (60 + 37.5) * 0.85 = 82.725 -> 83 + 5 = 88
    expect(
      quotePremium(
        [
          { type: "rune", cursed: true },
          { type: "rune", cursed: true },
          { type: "rune", cursed: true },
        ],
        ctx()
      )
    ).toBe(88);
  });
});

describe("quote: contract counting across steps", () => {
  it("treats the first quote as the first insurance, the second with discount", () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "sword" }] },
      ],
    });
    expect(out).toEqual({
      results: [{ premium: 115 }, { premium: 90 }],
    });
  });

  it("gives a seasoned customer the repeat discount from the first quote on", () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 1 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "sword" }] },
      ],
    });
    expect(out).toEqual({
      results: [{ premium: 90 }, { premium: 90 }],
    });
  });
});

// --------------------------------------------------------------- claims ---

describe("claim: deductible and cap", () => {
  it("applies a 100 G deductible per damage event", () => {
    const policy = createPolicy([{ type: "sword" }]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "sword", amount: 400 }],
    });
    expect(result).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it("pays nothing when damage does not exceed the deductible", () => {
    const policy = createPolicy([{ type: "sword" }]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [{ itemType: "sword", amount: 100 }],
    });
    expect(result).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it("caps the total payout per policy at twice the insurance sum", () => {
    const policy = createPolicy([{ type: "sword" }]); // cap 2000
    const first = processClaim(policy, {
      cause: "dragon fire",
      damages: [{ itemType: "sword", amount: 5000 }],
    });
    expect(first).toEqual({ payout: 2000, remainingCap: 0 });
    const second = processClaim(policy, {
      cause: "theft",
      damages: [{ itemType: "sword", amount: 500 }],
    });
    expect(second).toEqual({ payout: 0, remainingCap: 0 });
  });

  it("applies the deductible once per damage event, not per item", () => {
    const policy = createPolicy([{ type: "sword" }, { type: "amulet" }]);
    const result = processClaim(policy, {
      cause: "fire",
      damages: [
        { itemType: "sword", amount: 300 },
        { itemType: "amulet", amount: 200 },
      ],
    });
    expect(result).toEqual({ payout: 400, remainingCap: 2800 });
  });

  it("subtracts each claim's payout from the policy's remaining cap", () => {
    const policy = createPolicy([{ type: "amulet" }]); // sum 600, cap 1200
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
});

describe("claim: special reimbursements", () => {
  it("reimburses damage to items of enchantment level >= 8 at 50 %", () => {
    const policy = createPolicy([{ type: "sword", enchantment: 8 }]);
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "sword", amount: 400 }],
    });
    // 400 * 0.5 - 100 = 100
    expect(result).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it("does not halve damage for enchantment level below 8", () => {
    const policy = createPolicy([{ type: "sword", enchantment: 7 }]);
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "sword", amount: 400 }],
    });
    expect(result).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it("reimburses damage to dragon material items fully", () => {
    const policy = createPolicy([{ type: "sword", material: "dragon" }]);
    const result = processClaim(policy, {
      cause: "dragon fire",
      damages: [{ itemType: "sword", amount: 400 }],
    });
    expect(result).toEqual({ payout: 300, remainingCap: 1700 });
  });

  it("halves damage to a highly enchanted non-dragon item", () => {
    const policy = createPolicy([
      { type: "sword", material: "steel", enchantment: 9 },
    ]);
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "sword", amount: 400 }],
    });
    expect(result).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it("rounds payouts down to whole G", () => {
    const policy = createPolicy([{ type: "sword", enchantment: 8 }]);
    const result = processClaim(policy, {
      cause: "spell mishap",
      damages: [{ itemType: "sword", amount: 201 }],
    });
    // 201 * 0.5 = 100.5 - 100 = 0.5 -> 0
    expect(result).toEqual({ payout: 0, remainingCap: 2000 });
  });
});

// ------------------------------------------------------------- end-to-end ---

describe("end-to-end scenarios", () => {
  it("matches the schema example 1 (quote only)", () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
          ],
        },
      ],
    });
    // First insurance: 100 * 1.1 + 5 = 115
    expect(out).toEqual({ results: [{ premium: 115 }] });
  });

  it("matches the schema example 2 (quote plus two claims)", () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "amulet", material: "silver", enchantment: 2, cursed: false },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "fire",
            damages: [{ itemType: "amulet", amount: 200 }],
          },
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
    });
    // Loyal, past first insurance: 60 * 0.8 * 0.85 = 40.8 -> 41; + 5 = 46
    expect(out).toEqual({
      results: [
        { premium: 46 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it("handles multiple policies with independent caps", () => {
    const out = runScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        // potion: 40 * 0.8 * 0.85 = 27.2 -> 28 + 5 = 33
        { op: "quote", items: [{ type: "potion" }] },
        // rune: 25 * 0.8 * 0.85 = 17 + 5 = 22
        { op: "quote", items: [{ type: "rune" }] },
        {
          op: "claim",
          policy: 1,
          incident: {
            cause: "fire",
            damages: [{ itemType: "rune", amount: 125 }],
          },
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "frost",
            damages: [{ itemType: "potion", amount: 150 }],
          },
        },
      ],
    });
    expect(out).toEqual({
      results: [
        { premium: 33 },
        { premium: 22 },
        { payout: 25, remainingCap: 475 },
        { payout: 50, remainingCap: 750 },
      ],
    });
  });

  it("runs via the claim-office CLI executable", () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "staff", enchantment: 5 }] },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "spell mishap",
            damages: [{ itemType: "staff", amount: 300 }],
          },
        },
      ],
    });
    // 80 * 1.3 * 1.1 = 114.4 -> 115 + 5 = 120
    // claim: 300 - 100 = 200, cap 1600 -> 1400
    expect(out).toEqual({
      results: [{ premium: 120 }, { payout: 200, remainingCap: 1400 }],
    });
  });
});
