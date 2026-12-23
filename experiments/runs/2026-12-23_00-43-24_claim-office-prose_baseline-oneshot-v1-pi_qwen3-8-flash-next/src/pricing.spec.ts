import { describe, expect, it } from "vitest";
import {
  basePremiumOf,
  componentPremium,
  insuranceSum,
  quotePremium,
} from "./pricing";
import type { Customer, ItemInput } from "./types";

const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };
const LOYAL_CUSTOMER: Customer = { yearsWithMHPCO: 5 };

function item(type: string, overrides: Partial<ItemInput> = {}): ItemInput {
  return { type, ...overrides };
}

function repeated(type: string, count: number): ItemInput[] {
  return Array.from({ length: count }, () => item(type));
}

describe("MHPCO price list", () => {
  it("charges the published base premium for each main item", () => {
    expect(basePremiumOf([item("sword")])).toBe(100);
    expect(basePremiumOf([item("amulet")])).toBe(60);
    expect(basePremiumOf([item("staff")])).toBe(80);
    expect(basePremiumOf([item("potion")])).toBe(40);
  });

  it("charges 25 G per single component", () => {
    expect(basePremiumOf([item("rune")])).toBe(25);
    expect(basePremiumOf([item("moonstone")])).toBe(25);
  });

  it("rejects unknown item types", () => {
    expect(() => basePremiumOf([item("broomstick")])).toThrow(
      /Unknown item type/,
    );
  });
});

describe("component blocks", () => {
  it("offers a block of three alike components at the special premium", () => {
    expect(basePremiumOf(repeated("rune", 3))).toBe(60);
    expect(basePremiumOf(repeated("moonstone", 3))).toBe(60);
  });

  it("prices components beyond a full block individually", () => {
    // 4 runes: one block (60) + one single (25)
    expect(basePremiumOf(repeated("rune", 4))).toBe(85);
    // 6 moonstones: two blocks
    expect(basePremiumOf(repeated("moonstone", 6))).toBe(120);
  });

  it("does not mix component kinds into one block", () => {
    expect(basePremiumOf([item("rune"), item("rune"), item("moonstone")])).toBe(
      75,
    );
  });

  it("exposes block pricing directly", () => {
    expect(componentPremium(2)).toBe(50);
    expect(componentPremium(3)).toBe(60);
    expect(componentPremium(4)).toBe(85);
  });
});

describe("insurance sum", () => {
  it("sums the insured values of the items", () => {
    expect(insuranceSum([item("sword"), item("amulet")])).toBe(1600);
    expect(insuranceSum([item("staff"), item("potion")])).toBe(1200);
    expect(insuranceSum(repeated("rune", 3))).toBe(750);
  });
});

describe("quote premium", () => {
  it("adds the 5 G processing fee to a plain first contract", () => {
    // sword: base 100, first contract +10 % => 110, fee => 115
    expect(quotePremium([item("sword")], NEW_CUSTOMER, 0)).toBe(115);
  });

  it("charges the processing fee even for an empty quote", () => {
    expect(quotePremium([], NEW_CUSTOMER, 0)).toBe(5);
  });

  it("adds the 10 % initial assessment surcharge to the first contract", () => {
    // potion: 40 * 1.1 = 44, fee => 49
    expect(quotePremium([item("potion")], NEW_CUSTOMER, 0)).toBe(49);
  });

  it("grants the 15 % discount on each contract after the first", () => {
    // potion: 40 * 0.85 = 34, fee => 39
    expect(quotePremium([item("potion")], NEW_CUSTOMER, 1)).toBe(39);
    expect(quotePremium([item("potion")], NEW_CUSTOMER, 7)).toBe(39);
  });

  it("adds the 50 % risk surcharge for cursed items", () => {
    // 2 swords: 200 * 1.5 = 300, * 1.1 = 330, fee => 335
    const cursedSwords = [
      item("sword", { cursed: true }),
      item("sword", { cursed: true }),
    ];
    expect(quotePremium(cursedSwords, NEW_CUSTOMER, 0)).toBe(335);
  });

  it("adds the 30 % risk surcharge for highly enchanted items", () => {
    // sword, enchantment 5: 100 * 1.3 = 130, * 1.1 = 143, fee => 148
    const sword = item("sword", { enchantment: 5 });
    expect(quotePremium([sword], NEW_CUSTOMER, 0)).toBe(148);
  });

  it("does not surcharge enchantment level 4", () => {
    const sword = item("sword", { enchantment: 4 });
    expect(quotePremium([sword], NEW_CUSTOMER, 0)).toBe(115);
  });

  it("stacks cursed and enchanted surcharges", () => {
    // 100 * 1.5 = 150, * 1.3 = 195, * 1.1 = 214.5 -> 215, fee => 220
    const sword = item("sword", { cursed: true, enchantment: 6 });
    expect(quotePremium([sword], NEW_CUSTOMER, 0)).toBe(220);
  });

  it("grants the 20 % loyalty discount from 2 years on", () => {
    // sword: 100 * 0.8 = 80, * 1.1 = 88, fee => 93
    expect(quotePremium([item("sword")], { yearsWithMHPCO: 2 }, 0)).toBe(93);
  });

  it("keeps customers below the loyalty threshold at list price", () => {
    expect(quotePremium([item("sword")], { yearsWithMHPCO: 1 }, 0)).toBe(115);
  });

  it("combines the loyalty discount with the first-contract surcharge", () => {
    // amulet, 5 years: 60 * 0.8 = 48, * 1.1 = 52.8 -> 53, fee => 58
    expect(quotePremium([item("amulet")], LOYAL_CUSTOMER, 0)).toBe(58);
  });

  it("combines the loyalty discount with the renewal discount", () => {
    // amulet, 5 years, later contract: 60 * 0.8 = 48, * 0.85 = 40.8 -> 41,
    // fee => 46
    expect(quotePremium([item("amulet")], LOYAL_CUSTOMER, 2)).toBe(46);
  });

  it("rounds every step to whole G in the MHPCO's favour", () => {
    // rune, enchanted: 25 * 1.3 = 32.5 -> 33; first contract: 33 * 1.1 =
    // 36.3 -> 37; fee => 42
    const rune = item("rune", { enchantment: 5 });
    expect(quotePremium([rune], NEW_CUSTOMER, 0)).toBe(42);
  });

  it("prices a mixed quote from the summed base premiums", () => {
    // sword + amulet + 3 runes: 100 + 60 + 60 = 220; cursed: 330;
    // first contract: 363; fee => 368
    const items = [
      item("sword", { cursed: true }),
      item("amulet"),
      ...repeated("rune", 3),
    ];
    expect(quotePremium(items, NEW_CUSTOMER, 0)).toBe(368);
  });
});