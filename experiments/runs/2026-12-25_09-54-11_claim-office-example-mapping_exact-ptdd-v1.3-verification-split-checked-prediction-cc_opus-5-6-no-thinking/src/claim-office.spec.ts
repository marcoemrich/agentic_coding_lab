import { describe, expect, it } from "vitest";
import { processScenario, type Item } from "./claim-office.js";
import { claim, items, quote } from "./scenario-builders.spec-helper.js";

const run = (yearsWithMHPCO: number, ...steps: Parameters<typeof processScenario>[0]["steps"]) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;

const settle = (insured: Item[], ...damages: [itemType: string, amount: number][]) =>
  run(0, quote(...insured), claim(0, ...damages))[1];

describe("MHPCO claim office", () => {
  // Quote premiums (final premium = base + modifiers + 5 G fee; a newcomer's first contract carries +10 %)
  it("quotes 5 G for an empty item list -- only the processing fee", () => {
    expect(run(0, quote())).toEqual([{ premium: 5 }]);
  });
  it("quotes 71 G for an amulet -- 60 base + 6 first insurance + 5 fee", () => {
    expect(run(0, quote({ type: "amulet" }))).toEqual([{ premium: 71 }]);
  });
  it("quotes 115 G for a sword -- 100 base + 10 first insurance + 5 fee", () => {
    expect(run(0, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
  });
  it("quotes 181 G for a sword and an amulet -- base premiums 100 + 60 are summed", () => {
    expect(run(0, quote({ type: "sword" }, { type: "amulet" }))).toEqual([{ premium: 181 }]);
  });
  it("quotes 93 G for a staff -- 80 base + 8 + 5", () => {
    expect(run(0, quote({ type: "staff" }))).toEqual([{ premium: 93 }]);
  });
  it("quotes 49 G for a potion -- 40 base + 4 + 5", () => {
    expect(run(0, quote({ type: "potion" }))).toEqual([{ premium: 49 }]);
  });
  it("quotes 60 G for 2 runes -- 50 base + 5 + 5", () => {
    expect(run(0, quote(...items("rune", 2)))).toEqual([{ premium: 60 }]);
  });
  it("quotes 60 G for 2 moonstones -- 50 base + 5 + 5", () => {
    expect(run(0, quote(...items("moonstone", 2)))).toEqual([{ premium: 60 }]);
  });
  it("quotes 198 G for 7 runes -- 175 base, no block; 197.5 is rounded up", () => {
    expect(run(0, quote(...items("rune", 7)))).toEqual([{ premium: 198 }]);
  });
  it("quotes 71 G for 3 runes -- building block base 60 + 6 + 5", () => {
    expect(run(0, quote(...items("rune", 3)))).toEqual([{ premium: 71 }]);
  });
  it("quotes 137 G for 3 runes and 3 moonstones -- two separate blocks, 120 base + 12 + 5", () => {
    expect(run(0, quote(...items("rune", 3), ...items("moonstone", 3)))).toEqual([{ premium: 137 }]);
  });
  it("quotes 165 G for a cursed sword (enchantment 3) -- 100 + 50 curse + 10 + 5", () => {
    expect(run(0, quote({ type: "sword", material: "steel", enchantment: 3, cursed: true }))).toEqual([{ premium: 165 }]);
  });
  it("quotes 145 G for a sword with exactly enchantment 5 -- 100 + 30 high enchantment + 10 + 5", () => {
    expect(run(0, quote({ type: "sword", enchantment: 5 }))).toEqual([{ premium: 145 }]);
  });
  it("quotes 95 G for a sword at exactly 2 years with MHPCO -- 100 - 20 loyalty + 10 + 5", () => {
    expect(run(2, quote({ type: "sword" }))).toEqual([{ premium: 95 }]);
  });
  it("quotes 100 G for the customer's second sword contract -- 100 + 10 - 15 follow-up + 5", () => {
    const sword = quote({ type: "sword" });
    expect(run(0, sword, sword)).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("throws an error naming the type when a quoted item has an unknown type (broomstick)", () => {
    expect(() => run(0, quote({ type: "broomstick" }))).toThrow("broomstick");
  });

  // Claims
  it("pays 400 G for 500 G damage to a regular sword, remaining cap 1600 G", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 3 };
    expect(settle([steelSword], ["sword", 500])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("pays 100 G for 200 G damage to a rune, remaining cap 400 G -- insurance value 250", () => {
    expect(settle([{ type: "rune" }], ["rune", 200])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("pays 600 G for a dragon attack on sword (500) and amulet (300), remaining cap 2600 G -- deductible per damaged item", () => {
    expect(settle([{ type: "sword" }, { type: "amulet" }], ["sword", 500], ["amulet", 300])).toEqual({
      payout: 600,
      remainingCap: 2600,
    });
  });
  it("pays 400 G for 1000 G damage to a dragon-material sword with exactly enchantment 8 -- 50 % first, then deductible", () => {
    const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(settle([dragonSword], ["sword", 1000])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("pays 350 G when the payout calculation yields 350.5 G -- rounded down", () => {
    expect(settle([{ type: "sword", enchantment: 9 }], ["sword", 901])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("pays 0 G for damage below the deductible -- reading: a payout is never negative", () => {
    expect(settle([{ type: "sword" }], ["sword", 50])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("reduces the second of two 1500 G claims to the remaining cap -- 1400 / 600 left, then 600 / 0 left", () => {
    const [, first, second] = run(0, quote({ type: "sword" }), claim(0, ["sword", 1500]), claim(0, ["sword", 1500]));
    expect(first).toEqual({ payout: 1400, remainingCap: 600 });
    expect(second).toEqual({ payout: 600, remainingCap: 0 });
  });
  it("throws an error when the damaged item type is not part of the policy (amulet, only a sword insured)", () => {
    expect(() => settle([{ type: "sword" }], ["amulet", 300])).toThrow("amulet");
  });
  it("throws an error when more swords are damaged than insured -- the whole claim is rejected", () => {
    expect(() => settle([{ type: "sword" }], ["sword", 500], ["sword", 500])).toThrow("sword");
  });
  it("throws an error when a damage amount is negative (-200)", () => {
    expect(() => settle([{ type: "sword" }], ["sword", -200])).toThrow("-200");
  });
  it("throws an error when the claim's policy index is not an earlier quote step -- reading", () => {
    const damage: [string, number] = ["sword", 200];
    expect(() => run(0, quote({ type: "sword" }), claim(0, damage), claim(1, damage))).toThrow("policy");
  });

  describe("validation", () => {
    it("quotes 115 G for 4 runes -- 100 base, a block requires exactly 3", () => {
      expect(run(0, quote(...items("rune", 4)))).toEqual([{ premium: 115 }]);
    });
    it("quotes 88 G for 2 runes and 1 moonstone -- 75 base, different types are not alike", () => {
      expect(run(0, quote(...items("rune", 2), { type: "moonstone" }))).toEqual([{ premium: 88 }]);
    });
    it("quotes 335 G for 3 swords -- blocks are offered for components only", () => {
      expect(run(0, quote(...items("sword", 3)))).toEqual([{ premium: 335 }]);
    });
    it("quotes 231 G for a cursed sword and a plain amulet -- 210 before policy modifiers, curse only on the sword", () => {
      expect(run(0, quote({ type: "sword", cursed: true }, { type: "amulet" }))).toEqual([{ premium: 231 }]);
    });
    it("quotes 115 G for a sword with enchantment 4 -- no surcharge", () => {
      expect(run(0, quote({ type: "sword", enchantment: 4 }))).toEqual([{ premium: 115 }]);
    });
    it("quotes 165 G for a cursed sword with enchantment 4 -- curse surcharge only", () => {
      expect(run(0, quote({ type: "sword", enchantment: 4, cursed: true }))).toEqual([{ premium: 165 }]);
    });
    it("quotes 195 G for a cursed sword with exactly enchantment 5 -- both surcharges", () => {
      expect(run(0, quote({ type: "sword", enchantment: 5, cursed: true }))).toEqual([{ premium: 195 }]);
    });
    it("quotes 115 G for a sword at 1 year with MHPCO -- no loyalty discount", () => {
      expect(run(1, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
    });
    it("quotes 160 G for a 3-year customer's second contract, a cursed sword with enchantment 7", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      expect(run(3, quote(), quote(cursedSword))[1]).toEqual({ premium: 160 });
    });
    it("quotes 100 G for a third sword contract too -- discount on each contract after the first", () => {
      const sword = quote({ type: "sword" });
      expect(run(0, sword, sword, sword)[2]).toEqual({ premium: 100 });
    });
    it("pays 400 G for 1000 G damage to a dragon-material sword with enchantment 9 -- the 50 % rule wins", () => {
      expect(settle([{ type: "sword", material: "dragon", enchantment: 9 }], ["sword", 1000])).toMatchObject({ payout: 400 });
    });
    it("pays 700 G for 800 G damage to a dragon-material sword with enchantment 5", () => {
      expect(settle([{ type: "sword", material: "dragon", enchantment: 5 }], ["sword", 800])).toMatchObject({ payout: 700 });
    });
    it("pays 400 G for 1000 G damage to a steel sword with enchantment 9", () => {
      expect(settle([{ type: "sword", material: "steel", enchantment: 9 }], ["sword", 1000])).toMatchObject({ payout: 400 });
    });
    it("pays 900 G for 1000 G damage to a steel sword with enchantment 7 -- below the threshold", () => {
      expect(settle([{ type: "sword", material: "steel", enchantment: 7 }], ["sword", 1000])).toMatchObject({ payout: 900 });
    });
    it("leaves a remaining cap of 1100 G after a 100 G payout on an amulet -- insurance value 600", () => {
      expect(settle([{ type: "amulet" }], ["amulet", 200])).toEqual({ payout: 100, remainingCap: 1100 });
    });
    it("leaves a remaining cap of 1500 G after a 100 G payout on a staff -- insurance value 800", () => {
      expect(settle([{ type: "staff" }], ["staff", 200])).toEqual({ payout: 100, remainingCap: 1500 });
    });
    it("leaves a remaining cap of 700 G after a 100 G payout on a potion -- insurance value 400", () => {
      expect(settle([{ type: "potion" }], ["potion", 200])).toEqual({ payout: 100, remainingCap: 700 });
    });
    it("leaves a remaining cap of 400 G after a 100 G payout on a moonstone -- insurance value 250", () => {
      expect(settle([{ type: "moonstone" }], ["moonstone", 200])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("matches repeated damages to insured items of that type in policy order (plain + enchantment 9 sword, 1000 G each -> 1300 G) -- reading", () => {
      const swords = [{ type: "sword" }, { type: "sword", enchantment: 9 }];
      expect(settle(swords, ["sword", 1000], ["sword", 1000])).toEqual({ payout: 1300, remainingCap: 2700 });
    });
    it("caps two swords at 4000 G and applies the deductible to each damaged sword -- 800 paid, 3200 left", () => {
      expect(settle(items("sword", 2), ["sword", 500], ["sword", 500])).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("caps a cursed sword at 2000 G -- premium modifiers do not raise the cap", () => {
      expect(settle([{ type: "sword", cursed: true }], ["sword", 2500])).toEqual({ payout: 2000, remainingCap: 0 });
    });
    it("caps a sword and 3 runes at 3500 G -- the block discount does not lower the insurance sum", () => {
      expect(settle([{ type: "sword" }, ...items("rune", 3)], ["sword", 200])).toEqual({ payout: 100, remainingCap: 3400 });
    });
    it("does not let damage below the deductible reduce the payout for another item -- 0 + 200", () => {
      expect(settle([{ type: "sword" }, { type: "amulet" }], ["sword", 50], ["amulet", 300])).toMatchObject({ payout: 200 });
    });
    it("keeps a separate cap per policy, addressed by step index", () => {
      const results = run(
        0,
        quote({ type: "sword" }),
        claim(0, ["sword", 200]),
        quote({ type: "amulet" }),
        claim(2, ["amulet", 200]),
        claim(0, ["sword", 200]),
      );
      expect(results[3]).toEqual({ payout: 100, remainingCap: 1100 });
      expect(results[4]).toEqual({ payout: 100, remainingCap: 1800 });
    });
    it("does not count a claim as a contract -- quote, claim, quote gives 100 G for the second sword", () => {
      const sword = quote({ type: "sword" });
      expect(run(0, sword, claim(0, ["sword", 200]), sword)[2]).toEqual({ premium: 100 });
    });
    it("throws an error when the damaged item has an unknown type", () => {
      expect(() => settle([{ type: "sword" }], ["broomstick", 300])).toThrow("broomstick");
    });
  });
});
