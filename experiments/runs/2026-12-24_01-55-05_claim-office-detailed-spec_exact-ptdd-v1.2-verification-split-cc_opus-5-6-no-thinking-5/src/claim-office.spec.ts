import { describe, expect, it } from "vitest";
import { runScenario } from "./claim-office.js";
import type { Item } from "./catalogue.js";
import type { Damage } from "./claim.js";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const premiumOf = (items: Item[], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps: [quote(...items)] })[0];

const times = (count: number, item: Item) => Array.from({ length: count }, () => item);

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "fire", damages },
});

const claimsOn = (items: Item[], ...claims: Damage[][]) =>
  runScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [quote(...items), ...claims.map((damages) => claim(0, ...damages))],
  }).slice(1);

describe("MHPCO claim office", () => {
  it("quotes an empty item list at the processing fee only -- 5 G", () => {
    expect(premiumOf([])).toEqual({ premium: 5 });
  });
  it("quotes a sword with first-insurance surcharge and fee -- 100 + 10 + 5 = 115 G", () => {
    expect(premiumOf([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("quotes an amulet from its 60 G base premium -- 71 G", () => {
    expect(premiumOf([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("quotes a staff from its 80 G base premium -- 93 G", () => {
    expect(premiumOf([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("quotes a potion from its 40 G base premium -- 49 G", () => {
    expect(premiumOf([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("quotes a rune from its 25 G base premium, rounded up -- 32.5 becomes 33 G", () => {
    expect(premiumOf([{ type: "rune" }])).toEqual({ premium: 33 });
  });
  it("quotes a moonstone from its 25 G base premium, rounded up -- 32.5 becomes 33 G", () => {
    expect(premiumOf([{ type: "moonstone" }])).toEqual({ premium: 33 });
  });
  it("charges exactly three runes as one building block -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual({ premium: 71 });
  });
  it("adds a 50 % risk surcharge for a cursed item -- sword 165 G", () => {
    expect(premiumOf([{ type: "sword", cursed: true }])).toEqual({ premium: 165 });
  });
  it("adds a 30 % risk surcharge from enchantment level 5 -- sword 145 G", () => {
    expect(premiumOf([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
  });
  it("grants 20 % loyalty discount from 2 years with MHPCO -- sword 95 G", () => {
    expect(premiumOf([{ type: "sword" }], 2)).toEqual({ premium: 95 });
  });
  it("grants 15 % follow-up discount on every quote after the first -- sword 115, then 100, then 100 G", () => {
    const sword = { type: "sword" };
    const steps = [quote(sword), quote(sword), quote(sword)];
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps })).toEqual([
      { premium: 115 },
      { premium: 100 },
      { premium: 100 },
    ]);
  });
  it("throws an Error for a quote with an unknown item type", () => {
    expect(() => premiumOf([{ type: "broomstick" }])).toThrow(Error);
  });
  it("reimburses a damage minus the 100 G deductible and reports the remaining cap -- sword damage 500: payout 400, remaining 1600", () => {
    expect(claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("reimburses 50 % for an item of enchantment level 8 -- damage 500: 250 - 100 = 150 G", () => {
    expect(claimsOn([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 150, remainingCap: 1850 },
    ]);
  });
  it("reimburses 0 G when the deductible exceeds the damage (reading: never negative) -- damage 60: 0 G", () => {
    expect(claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: 60 }])).toEqual([
      { payout: 0, remainingCap: 2000 },
    ]);
  });
  it("sums the damages of a claim with one deductible per entry -- sword 500 + amulet 300 = 600 G", () => {
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ];
    expect(claimsOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([
      { payout: 600, remainingCap: 2600 },
    ]);
  });
  it("rounds the payout down -- damage 301 at 50 % = 50.5 becomes 50 G", () => {
    expect(claimsOn([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 301 }])).toEqual([
      { payout: 50, remainingCap: 1950 },
    ]);
  });
  it("limits a payout to the cap of twice the insurance sum -- sword damage 3000: 2000, remaining 0", () => {
    expect(claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: 3000 }])).toEqual([
      { payout: 2000, remainingCap: 0 },
    ]);
  });
  it("lets later claims draw only on what is left of the cap -- 1400 then 600 of a sword policy", () => {
    const damages = [{ itemType: "sword", amount: 1500 }];
    expect(claimsOn([{ type: "sword" }], damages, damages)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("throws an Error for damage to an item type the policy does not cover", () => {
    expect(() => claimsOn([{ type: "sword" }], [{ itemType: "amulet", amount: 500 }])).toThrow(/amulet/);
  });
  it("throws an Error for more damages of a type than the policy covers items of it", () => {
    const damage = { itemType: "sword", amount: 500 };
    expect(() => claimsOn([{ type: "sword" }], [damage, damage])).toThrow(/sword/);
  });
  it("throws an Error for a negative damage amount", () => {
    expect(() => claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: -1 }])).toThrow(/negative/i);
  });
  it("throws an Error for a claim whose policy is not an earlier quote step (reading)", () => {
    const steps = [claim(1), quote({ type: "sword" })];
    expect(() => runScenario({ customer: { yearsWithMHPCO: 0 }, steps })).toThrow(/policy/i);
  });

  describe("validation", () => {
    it("matches damages of one type to the covered items in policy order (reading) -- plain sword 400, then enchanted sword 150 = 550 G", () => {
      const damage = { itemType: "sword", amount: 500 };
      const items = [{ type: "sword" }, { type: "sword", enchantment: 8 }];
      expect(claimsOn(items, [damage], [damage, damage])).toEqual([
        { payout: 400, remainingCap: 3600 },
        { payout: 550, remainingCap: 3050 },
      ]);
    });
    it("sums the base premiums of several items -- sword + amulet = 160 + 16 + 5 = 181 G", () => {
      expect(premiumOf([{ type: "sword" }, { type: "amulet" }])).toEqual({ premium: 181 });
    });
    it("adds both item surcharges for a cursed item of enchantment 5 -- sword 195 G", () => {
      expect(premiumOf([{ type: "sword", cursed: true, enchantment: 5 }])).toEqual({ premium: 195 });
    });
    it("adds no enchantment surcharge at level 4 -- sword 115 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });
    it("grants no loyalty discount at 1 year -- sword 115 G", () => {
      expect(premiumOf([{ type: "sword" }], 1)).toEqual({ premium: 115 });
    });
    it("combines all modifiers without compounding -- cursed enchanted sword + amulet, loyal follow-up: 160 + 80 - 40 + 5 = 205 G", () => {
      const items = [{ type: "sword", cursed: true, enchantment: 5 }, { type: "amulet" }];
      const results = runScenario({ customer: { yearsWithMHPCO: 2 }, steps: [quote(), quote(...items)] });
      expect(results[1]).toEqual({ premium: 205 });
    });
    it("charges four runes individually -- 100 + 10 + 5 = 115 G", () => {
      expect(premiumOf(times(4, { type: "rune" }))).toEqual({ premium: 115 });
    });
    it("charges six runes individually, never as two blocks -- 150 + 15 + 5 = 170 G", () => {
      expect(premiumOf(times(6, { type: "rune" }))).toEqual({ premium: 170 });
    });
    it("charges three moonstones as one building block -- 71 G", () => {
      expect(premiumOf(times(3, { type: "moonstone" }))).toEqual({ premium: 71 });
    });
    it("does not mix component types into a block -- 2 runes + 1 moonstone = 87.5 becomes 88 G", () => {
      expect(premiumOf([...times(2, { type: "rune" }), { type: "moonstone" }])).toEqual({ premium: 88 });
    });
    it("allows one block per component type -- 3 runes + 3 moonstones = 120 + 12 + 5 = 137 G", () => {
      const items = [...times(3, { type: "rune" }), ...times(3, { type: "moonstone" })];
      expect(premiumOf(items)).toEqual({ premium: 137 });
    });
    it("gives no block price to three alike main items -- 3 swords = 335 G", () => {
      expect(premiumOf(times(3, { type: "sword" }))).toEqual({ premium: 335 });
    });
    it("adds the surcharge of a cursed component inside a block from its own base premium -- 60 + 12.5 + 6 + 5 = 83.5 becomes 84 G", () => {
      const items = [...times(2, { type: "rune" }), { type: "rune", cursed: true }];
      expect(premiumOf(items)).toEqual({ premium: 84 });
    });
    it("throws an Error for an item type named like an object built-in -- constructor", () => {
      expect(() => premiumOf([{ type: "constructor" }])).toThrow(/constructor/);
    });
    it("caps an amulet policy at 1200 G", () => {
      expect(claimsOn([{ type: "amulet" }], [{ itemType: "amulet", amount: 5000 }])).toEqual([
        { payout: 1200, remainingCap: 0 },
      ]);
    });
    it("caps a staff policy at 1600 G", () => {
      expect(claimsOn([{ type: "staff" }], [{ itemType: "staff", amount: 5000 }])).toEqual([
        { payout: 1600, remainingCap: 0 },
      ]);
    });
    it("caps a potion policy at 800 G", () => {
      expect(claimsOn([{ type: "potion" }], [{ itemType: "potion", amount: 5000 }])).toEqual([
        { payout: 800, remainingCap: 0 },
      ]);
    });
    it("caps a rune policy at 500 G", () => {
      expect(claimsOn([{ type: "rune" }], [{ itemType: "rune", amount: 5000 }])).toEqual([
        { payout: 500, remainingCap: 0 },
      ]);
    });
    it("caps a moonstone policy at 500 G", () => {
      expect(claimsOn([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 5000 }])).toEqual([
        { payout: 500, remainingCap: 0 },
      ]);
    });
    it("ignores the block price in the cap -- 3 runes 1500 G", () => {
      expect(claimsOn(times(3, { type: "rune" }), [{ itemType: "rune", amount: 5000 }])).toEqual([
        { payout: 1500, remainingCap: 0 },
      ]);
    });
    it("ignores surcharges in the cap and counts alike items fully -- 2 cursed swords 4000 G", () => {
      const items = times(2, { type: "sword", cursed: true });
      expect(claimsOn(items, [{ itemType: "sword", amount: 5000 }])).toEqual([{ payout: 4000, remainingCap: 0 }]);
    });
    it("reimburses dragon material fully -- damage 500: 400 G", () => {
      expect(claimsOn([{ type: "sword", material: "dragon" }], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("reimburses enchantment level 7 fully -- damage 500: 400 G", () => {
      expect(claimsOn([{ type: "sword", enchantment: 7 }], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("lets the 50 % clause take precedence over dragon material -- damage 500: 150 G", () => {
      const items = [{ type: "sword", material: "dragon", enchantment: 8 }];
      expect(claimsOn(items, [{ itemType: "sword", amount: 500 }])).toEqual([{ payout: 150, remainingCap: 1850 }]);
    });
    it("rounds only the final payout -- two damages of 50.5 pay 101 G", () => {
      const damage = { itemType: "sword", amount: 301 };
      expect(claimsOn(times(2, { type: "sword", enchantment: 8 }), [damage, damage])).toEqual([
        { payout: 101, remainingCap: 3899 },
      ]);
    });
    it("pays 0 G once the cap is exhausted", () => {
      const damages = [{ itemType: "sword", amount: 2100 }];
      expect(claimsOn([{ type: "sword" }], damages, damages)).toEqual([
        { payout: 2000, remainingCap: 0 },
        { payout: 0, remainingCap: 0 },
      ]);
    });
    it("keeps the caps of policies independent, addressed by step index", () => {
      const damage = { itemType: "sword", amount: 1500 };
      const steps = [quote({ type: "sword" }), claim(0, damage), quote({ type: "sword" }), claim(2, damage), claim(0, damage)];
      expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps })).toEqual([
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { premium: 100 },
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("throws an Error for damage to an unknown item type", () => {
      expect(() => claimsOn([{ type: "sword" }], [{ itemType: "broomstick", amount: 500 }])).toThrow(/broomstick/);
    });
  });
});
