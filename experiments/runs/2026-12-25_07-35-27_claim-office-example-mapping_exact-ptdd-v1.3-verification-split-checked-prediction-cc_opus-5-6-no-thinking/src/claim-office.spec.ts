import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";
import type { Damage, Item } from "./scenario.js";

const newcomer = { yearsWithMHPCO: 0 };

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const several = (count: number, item: Item): Item[] => Array.from({ length: count }, () => item);

const newcomerPremium = (...items: Item[]) =>
  processScenario({ customer: newcomer, steps: [quote(...items)] }).results[0];

const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages },
});

const claimOn = (items: Item[], ...damages: Damage[]) =>
  processScenario({ customer: newcomer, steps: [quote(...items), claim(0, ...damages)] })
    .results[1];

describe("Claim Office", () => {
  describe("quote", () => {
    it("charges only the processing fee for an empty item list -- 5 G", () => {
      expect(newcomerPremium()).toEqual({ premium: 5 });
    });
    it("quotes a newcomer's plain sword -- 115 G (100 base + 10 first insurance + 5 fee)", () => {
      expect(newcomerPremium({ type: "sword" })).toEqual({ premium: 115 });
    });
    it("quotes a newcomer's plain amulet -- 71 G (60 + 6 + 5)", () => {
      expect(newcomerPremium({ type: "amulet" })).toEqual({ premium: 71 });
    });
    it("quotes a newcomer's plain staff -- 93 G (80 + 8 + 5)", () => {
      expect(newcomerPremium({ type: "staff" })).toEqual({ premium: 93 });
    });
    it("quotes a newcomer's plain potion -- 49 G (40 + 4 + 5)", () => {
      expect(newcomerPremium({ type: "potion" })).toEqual({ premium: 49 });
    });
    it("sums the base premiums of a sword and an amulet -- 181 G (160 + 16 + 5)", () => {
      expect(newcomerPremium({ type: "sword" }, { type: "amulet" })).toEqual({ premium: 181 });
    });
    it("quotes 2 runes at 50 G base premium -- 60 G (50 + 5 + 5)", () => {
      expect(newcomerPremium({ type: "rune" }, { type: "rune" })).toEqual({ premium: 60 });
    });
    it("quotes 2 moonstones at 50 G base premium -- 60 G (50 + 5 + 5)", () => {
      expect(newcomerPremium({ type: "moonstone" }, { type: "moonstone" })).toEqual({ premium: 60 });
    });
    it("rounds a premium of 197.5 G up for 7 runes at 175 G base premium -- 198 G", () => {
      expect(newcomerPremium(...several(7, { type: "rune" }))).toEqual({ premium: 198 });
    });
    it("offers a block of 3 runes at 60 G base premium -- 71 G (60 + 6 + 5)", () => {
      expect(newcomerPremium(...several(3, { type: "rune" }))).toEqual({ premium: 71 });
    });
    it("offers separate blocks for 3 runes + 3 moonstones at 120 G base premium -- 137 G (120 + 12 + 5)", () => {
      expect(
        newcomerPremium(...several(3, { type: "rune" }), ...several(3, { type: "moonstone" })),
      ).toEqual({ premium: 137 });
    });
    it("adds the 50 % surcharge for a newcomer's cursed sword -- 165 G", () => {
      expect(newcomerPremium({ type: "sword", cursed: true })).toEqual({ premium: 165 });
    });
    it("adds the 30 % surcharge for a sword with exactly enchantment 5 -- 145 G (100 + 30 + 10 + 5)", () => {
      expect(newcomerPremium({ type: "sword", enchantment: 5 })).toEqual({ premium: 145 });
    });
    it("grants the 20 % loyalty discount at exactly 2 years -- 95 G (100 - 20 + 10 + 5)", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [quote({ type: "sword" })],
      });
      expect(results).toEqual([{ premium: 95 }]);
    });
    it("grants the 15 % follow-up discount on a newcomer's second quote -- 100 G (100 + 10 - 15 + 5)", () => {
      const { results } = processScenario({
        customer: newcomer,
        steps: [quote({ type: "sword" }), quote({ type: "sword" })],
      });
      expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
    });
    it("rejects an item of unknown type -- throws an error naming broomstick", () => {
      expect(() => newcomerPremium({ type: "broomstick" })).toThrow(/broomstick/);
    });
  });

  describe("claim", () => {
    it("reimburses 500 G damage to a regular sword minus deductible -- payout 400 G, remaining cap 1600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3 };
      expect(claimOn([sword], damage("sword", 500))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("reduces the second of two 1500 G claims to the remaining cap -- 1400/600 G, then 600/0 G", () => {
      const { results } = processScenario({
        customer: newcomer,
        steps: [
          quote({ type: "sword" }),
          claim(0, damage("sword", 1500)),
          claim(0, damage("sword", 1500)),
        ],
      });
      expect(results.slice(1)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("caps an amulet policy at twice 600 G -- payout 100 G, remaining cap 1100 G", () => {
      expect(claimOn([{ type: "amulet" }], damage("amulet", 200))).toEqual({
        payout: 100,
        remainingCap: 1100,
      });
    });
    it("caps a staff policy at twice 800 G -- payout 100 G, remaining cap 1500 G", () => {
      expect(claimOn([{ type: "staff" }], damage("staff", 200))).toEqual({
        payout: 100,
        remainingCap: 1500,
      });
    });
    it("caps a potion policy at twice 400 G -- payout 100 G, remaining cap 700 G", () => {
      expect(claimOn([{ type: "potion" }], damage("potion", 200))).toEqual({
        payout: 100,
        remainingCap: 700,
      });
    });
    it("reimburses 200 G damage to a rune -- payout 100 G, remaining cap 400 G", () => {
      expect(claimOn([{ type: "rune" }], damage("rune", 200))).toEqual({
        payout: 100,
        remainingCap: 400,
      });
    });
    it("caps a moonstone policy at twice 250 G -- payout 100 G, remaining cap 400 G", () => {
      expect(claimOn([{ type: "moonstone" }], damage("moonstone", 200))).toEqual({
        payout: 100,
        remainingCap: 400,
      });
    });
    it("applies the deductible per damaged item for sword 500 G + amulet 300 G -- payout 600 G, remaining cap 2600 G", () => {
      const items = [{ type: "sword" }, { type: "amulet" }];
      expect(claimOn(items, damage("sword", 500), damage("amulet", 300))).toEqual({
        payout: 600,
        remainingCap: 2600,
      });
    });
    it("reimburses 50 % for a steel sword with enchantment 9, damage 1000 G -- payout 400 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("rounds a payout of 350.5 G down for enchantment 8, damage 901 G -- payout 350 G", () => {
      expect(claimOn([{ type: "sword", enchantment: 8 }], damage("sword", 901))).toEqual({
        payout: 350,
        remainingCap: 1650,
      });
    });
    it("pays nothing for damage below the deductible (chosen reading: never negative) -- payout 0 G", () => {
      expect(claimOn([{ type: "sword" }], damage("sword", 50))).toEqual({
        payout: 0,
        remainingCap: 2000,
      });
    });
    it("matches several damages of one type to the insured items in listed order (chosen reading) -- payout 400 + 500 G", () => {
      const swords = [
        { type: "sword", enchantment: 9 },
        { type: "sword", enchantment: 3 },
      ];
      expect(claimOn(swords, damage("sword", 1000), damage("sword", 600))).toEqual({
        payout: 900,
        remainingCap: 3100,
      });
    });
    it("rejects a damage whose item is not insured -- throws an error naming amulet", () => {
      expect(() => claimOn([{ type: "sword" }], damage("amulet", 200))).toThrow(/amulet/);
    });
    it("rejects a negative damage amount -- throws an error naming -200", () => {
      expect(() => claimOn([{ type: "sword" }], damage("sword", -200))).toThrow(/-200/);
    });
    it("rejects a claim on a step that is not a quote (chosen reading) -- throws an error naming the policy", () => {
      const steps = [
        quote({ type: "sword" }),
        claim(0, damage("sword", 500)),
        claim(1, damage("sword", 500)),
      ];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(/policy: 1/);
    });
  });

  describe("validation", () => {
    it("grants no block for 4 runes at 100 G base premium -- 115 G", () => {
      expect(newcomerPremium(...several(4, { type: "rune" }))).toEqual({ premium: 115 });
    });
    it("grants no block for 2 runes + 1 moonstone at 75 G base premium -- 88 G (82.5 + 5 rounded up)", () => {
      expect(newcomerPremium(...several(2, { type: "rune" }), { type: "moonstone" })).toEqual({
        premium: 88,
      });
    });
    it("limits the cursed surcharge to the cursed sword next to a plain amulet -- 231 G (210 + 16 + 5)", () => {
      expect(newcomerPremium({ type: "sword", cursed: true }, { type: "amulet" })).toEqual({
        premium: 231,
      });
    });
    it("adds no enchantment surcharge at enchantment 4 -- 115 G", () => {
      expect(newcomerPremium({ type: "sword", enchantment: 4 })).toEqual({ premium: 115 });
    });
    it("adds only the curse surcharge for a cursed sword at enchantment 4 -- 165 G", () => {
      expect(newcomerPremium({ type: "sword", enchantment: 4, cursed: true })).toEqual({ premium: 165 });
    });
    it("adds both surcharges for a cursed sword with exactly enchantment 5 -- 195 G", () => {
      expect(newcomerPremium({ type: "sword", enchantment: 5, cursed: true })).toEqual({ premium: 195 });
    });
    it("grants no loyalty discount at 1 year -- 115 G", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [quote({ type: "sword" })],
      });
      expect(results).toEqual([{ premium: 115 }]);
    });
    it("quotes a long-standing customer's second contract for a cursed sword, enchantment 7 -- 160 G", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          quote({ type: "amulet" }),
          quote({ type: "sword", material: "steel", enchantment: 7, cursed: true }),
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on a third quote as well -- 100 G", () => {
      const steps = [quote({ type: "sword" }), quote({ type: "sword" }), quote({ type: "sword" })];
      expect(processScenario({ customer: newcomer, steps }).results[2]).toEqual({ premium: 100 });
    });
    it("does not count a claim as a contract: quote, claim, quote -- second premium 100 G", () => {
      const steps = [
        quote({ type: "sword" }),
        claim(0, damage("sword", 500)),
        quote({ type: "sword" }),
      ];
      expect(processScenario({ customer: newcomer, steps }).results[2]).toEqual({ premium: 100 });
    });
    it("pays 400 G for a dragon-material sword with exactly enchantment 8, damage 1000 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("pays 400 G for a dragon-material sword with enchantment 9, damage 1000 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("pays 700 G for a dragon-material sword with enchantment 5, damage 800 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimOn([sword], damage("sword", 800))).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("reimburses fully at enchantment 7, damage 800 G -- payout 700 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimOn([sword], damage("sword", 800))).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("caps two swords at 4000 G with a deductible per damage entry -- payout 800 G, remaining cap 3200 G", () => {
      const swords = several(2, { type: "sword" });
      expect(claimOn(swords, damage("sword", 500), damage("sword", 500))).toEqual({
        payout: 800,
        remainingCap: 3200,
      });
    });
    it("caps a cursed sword at 2000 G regardless of premium modifiers -- premium 165 G, remaining cap 1600 G", () => {
      const steps = [quote({ type: "sword", cursed: true }), claim(0, damage("sword", 500))];
      expect(processScenario({ customer: newcomer, steps }).results).toEqual([
        { premium: 165 },
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("caps a sword and a block of 3 runes at 3500 G -- payout 400 G, remaining cap 3100 G", () => {
      const items = [{ type: "sword" }, ...several(3, { type: "rune" })];
      expect(claimOn(items, damage("sword", 500))).toEqual({ payout: 400, remainingCap: 3100 });
    });
    it("keeps the caps of two policies apart -- each remaining cap 1600 G", () => {
      const { results } = processScenario({
        customer: newcomer,
        steps: [
          quote({ type: "sword" }),
          quote({ type: "sword" }),
          claim(0, damage("sword", 500)),
          claim(1, damage("sword", 500)),
        ],
      });
      expect(results.slice(2)).toEqual([
        { payout: 400, remainingCap: 1600 },
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("rejects a damage of unknown item type -- throws an error naming broomstick", () => {
      expect(() => claimOn([{ type: "sword" }], damage("broomstick", 200))).toThrow(/broomstick/);
    });
    it("rejects more damages of a type than insured items -- throws an error naming sword", () => {
      const damages = [damage("sword", 500), damage("sword", 500)];
      expect(() => claimOn([{ type: "sword" }], ...damages)).toThrow(/sword/);
    });
  });
});
