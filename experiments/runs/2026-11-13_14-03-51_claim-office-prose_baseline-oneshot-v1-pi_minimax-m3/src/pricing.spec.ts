import { describe, expect, it } from "vitest";
import {
  computePremium,
  policyBasePremium,
  policyInsuranceSum,
  policySurcharges,
  roundUp,
} from "./pricing.js";
import { Item } from "./types.js";

const NEWCOMER = { yearsWithMHPCO: 0, contractsBefore: 0 };

describe("policy base premium", () => {
  it("prices main items by the price list", () => {
    expect(policyBasePremium([{ type: "sword" }])).toBe(100);
    expect(policyBasePremium([{ type: "amulet" }])).toBe(60);
    expect(policyBasePremium([{ type: "staff" }])).toBe(80);
    expect(policyBasePremium([{ type: "potion" }])).toBe(40);
  });

  it("prices two alike components per component", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }])).toBe(50);
  });

  it("prices a block of exactly three alike components at 60 G", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(60);
  });

  it("does not build a block out of four alike components", () => {
    expect(
      policyBasePremium([
        { type: "rune" },
        { type: "rune" },
        { type: "rune" },
        { type: "rune" },
      ]),
    ).toBe(100);
  });

  it("does not build a block out of seven alike components", () => {
    const items: Item[] = Array.from({ length: 7 }, () => ({ type: "rune" }));
    expect(policyBasePremium(items)).toBe(175);
  });

  it("treats alike as the same type", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(75);
  });

  it("builds one block per component type", () => {
    const items: Item[] = [
      { type: "rune" },
      { type: "rune" },
      { type: "rune" },
      { type: "moonstone" },
      { type: "moonstone" },
      { type: "moonstone" },
    ];
    expect(policyBasePremium(items)).toBe(120);
  });

  it("rejects unknown item types", () => {
    expect(() => policyBasePremium([{ type: "broomstick" }])).toThrow(/unknown item type/);
  });
});

describe("policy insurance sum", () => {
  it("sums the insurance values of the items", () => {
    expect(policyInsuranceSum([{ type: "sword" }, { type: "amulet" }])).toBe(1600);
  });

  it("insures components at 250 G each, block or not", () => {
    const items: Item[] = [
      { type: "sword" },
      { type: "rune" },
      { type: "rune" },
      { type: "rune" },
    ];
    expect(policyInsuranceSum(items)).toBe(1750);
  });
});

describe("item surcharges", () => {
  it("adds 50 % of the item base premium for cursed items", () => {
    expect(policySurcharges([{ type: "sword", cursed: true }])).toBe(50);
  });

  it("adds 30 % of the item base premium from enchantment level 5", () => {
    expect(policySurcharges([{ type: "sword", enchantment: 5 }])).toBe(30);
    expect(policySurcharges([{ type: "sword", enchantment: 4 }])).toBe(0);
  });

  it("stacks both surcharges", () => {
    expect(policySurcharges([{ type: "sword", enchantment: 7, cursed: true }])).toBe(80);
  });

  it("applies the surcharge to the affected item only", () => {
    expect(
      policySurcharges([
        { type: "sword", cursed: true },
        { type: "amulet" },
      ]),
    ).toBe(50);
  });
});

describe("premium modifiers", () => {
  it("adds the first insurance surcharge and the processing fee", () => {
    expect(computePremium([{ type: "sword" }], NEWCOMER)).toBe(115);
  });

  it("charges the processing fee for an empty list of items", () => {
    expect(computePremium([], NEWCOMER)).toBe(5);
  });

  it("rounds the premium up in the MHPCO's favour", () => {
    // 75 G base + 10 % first insurance + 5 G fee = 87.5 G
    expect(computePremium([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }], NEWCOMER)).toBe(88);
  });

  it("gives long-standing customers a 20 % loyalty discount", () => {
    expect(computePremium([{ type: "sword" }], { yearsWithMHPCO: 2, contractsBefore: 0 })).toBe(
      95,
    );
    expect(computePremium([{ type: "sword" }], { yearsWithMHPCO: 1, contractsBefore: 0 })).toBe(115);
  });

  it("discounts every contract after the first one by 15 %", () => {
    // 100 G base + 10 % first insurance - 15 % follow-up + 5 G fee = 100 G
    expect(computePremium([{ type: "sword" }], { yearsWithMHPCO: 0, contractsBefore: 1 })).toBe(100);
  });

  it("keeps the first insurance surcharge on follow-up contracts", () => {
    // 100 + 50 curse + 30 enchantment - 20 loyalty + 10 first insurance - 15 follow-up + 5 fee
    expect(
      computePremium([{ type: "sword", enchantment: 7, cursed: true }], {
        yearsWithMHPCO: 3,
        contractsBefore: 1,
      }),
    ).toBe(160);
  });

  it("computes the integration example of the magus Velorin", () => {
    const items: Item[] = [
      { type: "staff", material: "oak", enchantment: 5 },
      { type: "amulet", material: "silver", enchantment: 6 },
      { type: "rune" },
      { type: "rune" },
      { type: "rune" },
    ];
    expect(computePremium(items, { yearsWithMHPCO: 1, contractsBefore: 0 })).toBe(267);
  });
});

describe("rounding", () => {
  it("rounds up", () => {
    expect(roundUp(197.5)).toBe(198);
    expect(roundUp(88)).toBe(88);
  });
});
