import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";
import { basePremium, type Item } from "./premium";

const several = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

const quote = (items: Item[], yearsWithMHPCO = 0) =>
  processScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];

const claim = (items: Item[], ...damages: [string, number][]) =>
  processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      { op: "claim", policy: 0, incident: { cause: "dragon", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) } },
    ],
  }).results[1];

describe("MHPCO Claim Office", () => {
  describe("base premiums", () => {
    it("sword has base premium 100 G", () => {
      expect(basePremium([{ type: "sword" }])).toBe(100);
    });
    it("amulet has base premium 60 G", () => {
      expect(basePremium([{ type: "amulet" }])).toBe(60);
    });
    it("staff has base premium 80 G", () => {
      expect(basePremium([{ type: "staff" }])).toBe(80);
    });
    it("potion has base premium 40 G", () => {
      expect(basePremium([{ type: "potion" }])).toBe(40);
    });
    it("rune has base premium 25 G", () => {
      expect(basePremium([{ type: "rune" }])).toBe(25);
    });
    it("moonstone has base premium 25 G", () => {
      expect(basePremium([{ type: "moonstone" }])).toBe(25);
    });
    it("2 runes -> 50 G", () => {
      expect(basePremium(several("rune", 2))).toBe(50);
    });
    it("3 runes -> 60 G (block applies)", () => {
      expect(basePremium(several("rune", 3))).toBe(60);
    });
    it("4 runes -> 100 G (no block, block requires exactly 3)", () => {
      expect(basePremium(several("rune", 4))).toBe(100);
    });
    it("7 runes -> 175 G", () => {
      expect(basePremium(several("rune", 7))).toBe(175);
    });
    it("2 runes + 1 moonstone -> 75 G (different types are not alike)", () => {
      expect(basePremium([...several("rune", 2), ...several("moonstone", 1)])).toBe(75);
    });
    it("3 runes + 3 moonstones -> 120 G (two blocks)", () => {
      expect(basePremium([...several("rune", 3), ...several("moonstone", 3)])).toBe(120);
    });
  });

  describe("quote", () => {
    it("empty item list -> premium 5 G (processing fee only)", () => {
      expect(quote([])).toEqual({ premium: 5 });
    });
    it("newcomer plain sword -> 115 G (100 + 10 first insurance + 5 fee)", () => {
      expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
    });
    it("newcomer cursed sword -> 165 G", () => {
      expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
    });
    it("cursed sword + plain amulet: curse applies to the sword only -> 231 G (160 + 50 + 16 + 5)", () => {
      expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
    });
    it("enchantment 5 sword -> 145 G (30 % surcharge)", () => {
      expect(quote([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
    });
    it("enchantment 4 sword -> 115 G (no high-enchantment surcharge)", () => {
      expect(quote([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });
    it("cursed enchantment 5 sword -> 195 G (both surcharges)", () => {
      expect(quote([{ type: "sword", cursed: true, enchantment: 5 }])).toEqual({ premium: 195 });
    });
    it("customer with exactly 2 years gets 20 % loyalty discount: sword -> 95 G", () => {
      expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
    });
    it("customer with 1 year gets no loyalty discount: sword -> 115 G", () => {
      expect(quote([{ type: "sword" }], 1)).toEqual({ premium: 115 });
    });
    it("second quote of a 3-year customer, cursed enchantment 7 sword -> 160 G", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "amulet" }] },
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("premium of 197.5 G is rounded up to 198 G (newcomer, 7 runes)", () => {
      expect(quote(several("rune", 7))).toEqual({ premium: 198 });
    });
    it("unknown item type is rejected with an Error naming the type", () => {
      expect(() => quote([{ type: "broomstick" }])).toThrow(/broomstick/);
    });
  });

  describe("claim", () => {
    it("regular sword (enchantment 3), damage 500 -> payout 400", () => {
      expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], ["sword", 500])).toMatchObject({ payout: 400 });
    });
    it("rune, damage 200 -> payout 100", () => {
      expect(claim([{ type: "rune" }], ["rune", 200])).toMatchObject({ payout: 100 });
    });
    it("damage below the deductible -> payout 0 (chosen reading: never negative)", () => {
      expect(claim([{ type: "sword" }], ["sword", 60])).toMatchObject({ payout: 0 });
    });
    it("sword 500 and amulet 300 damaged -> payout 600 (deductible per damaged item)", () => {
      expect(claim([{ type: "sword" }, { type: "amulet" }], ["sword", 500], ["amulet", 300])).toMatchObject({ payout: 600 });
    });
    it("dragon-material sword, enchantment 8, damage 1000 -> payout 400", () => {
      expect(claim([{ type: "sword", material: "dragon", enchantment: 8 }], ["sword", 1000])).toMatchObject({ payout: 400 });
    });
    it("dragon-material sword, enchantment 9, damage 1000 -> payout 400 (50 % rule wins)", () => {
      expect(claim([{ type: "sword", material: "dragon", enchantment: 9 }], ["sword", 1000])).toMatchObject({ payout: 400 });
    });
    it("dragon-material sword, enchantment 5, damage 800 -> payout 700", () => {
      expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }], ["sword", 800])).toMatchObject({ payout: 700 });
    });
    it("steel sword, enchantment 9, damage 1000 -> payout 400", () => {
      expect(claim([{ type: "sword", material: "steel", enchantment: 9 }], ["sword", 1000])).toMatchObject({ payout: 400 });
    });
    it("payout of 350.5 G is rounded down to 350 G (enchantment 8, damage 901)", () => {
      expect(claim([{ type: "sword", enchantment: 8 }], ["sword", 901])).toMatchObject({ payout: 350 });
    });
    it("cap is twice the insurance value per type: sword 2000, amulet 1200, staff 1600, potion 800, rune 500, moonstone 500", () => {
      const caps = { sword: 2000, amulet: 1200, staff: 1600, potion: 800, rune: 500, moonstone: 500 };
      for (const [type, cap] of Object.entries(caps)) {
        expect(claim([{ type }], [type, 100])).toEqual({ payout: 0, remainingCap: cap });
      }
    });
    it("sword + amulet -> cap 3200", () => {
      expect(claim([{ type: "sword" }, { type: "amulet" }], ["sword", 100])).toMatchObject({ remainingCap: 3200 });
    });
    it("cursed sword: premium modifiers do not raise the cap of 2000", () => {
      expect(claim([{ type: "sword", cursed: true }], ["sword", 100])).toMatchObject({ remainingCap: 2000 });
    });
    it("sword + 3 runes: block discount does not reduce insurance sum 1750 (cap 3500)", () => {
      expect(claim([{ type: "sword" }, ...several("rune", 3)], ["sword", 100])).toMatchObject({ remainingCap: 3500 });
    });
    it("two swords -> cap 4000 and each damage entry has its own deductible", () => {
      expect(claim(several("sword", 2), ["sword", 500], ["sword", 500])).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("successive claims of 1500 on a sword: 1400 / 600 left, then 600 / 0 left", () => {
      const hit = { op: "claim" as const, policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] } };
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, hit, hit],
      });
      expect(results.slice(1)).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
    });
    it("claim refers to the policy of the quote step given by its index", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "amulet" }] },
          { op: "quote", items: [{ type: "sword" }] },
          { op: "claim", policy: 1, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 300 }] } },
        ],
      });
      expect(results[2]).toEqual({ payout: 200, remainingCap: 1800 });
    });
    it("more damage entries of a type than insured rejects the whole claim with an Error", () => {
      expect(() => claim([{ type: "sword" }], ["sword", 500], ["sword", 500])).toThrow(/sword/);
    });
    it("damage to an item not in the policy is rejected with an Error", () => {
      expect(() => claim([{ type: "sword" }], ["amulet", 200])).toThrow(/amulet/);
    });
    it("damage to an unknown item type is rejected with an Error", () => {
      expect(() => claim([{ type: "sword" }], ["broomstick", 200])).toThrow(/broomstick/);
    });
    it("negative damage amount -200 is rejected with an Error", () => {
      expect(() => claim([{ type: "sword" }], ["sword", -200])).toThrow(/-200/);
    });
  });
});
