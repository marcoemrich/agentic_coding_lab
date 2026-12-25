import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";
import type { Damage } from "./claim-settlement";
import type { Item } from "./item";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages },
});

const claimResultFor = (items: Item[], ...damages: Damage[]) => resultsFor(0, quote(...items), claim(0, ...damages))[1];

const resultsFor = (yearsWithMHPCO: number, ...steps: Parameters<typeof processScenario>[0]["steps"]) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;

// Unless stated otherwise the customer has 0 years with MHPCO and it is the first quote,
// so a premium is base + item surcharges + 10 % first insurance + 5 G fee.
describe("MHPCO Claim Office", () => {
  it("quotes an empty item list -- premium 5 G (processing fee only)", () => {
    expect(resultsFor(0, quote())).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword -- base 100 G, premium 115 G", () => {
    expect(resultsFor(0, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
  });
  it("quotes an amulet -- base 60 G, premium 71 G", () => {
    expect(resultsFor(0, quote({ type: "amulet" }))).toEqual([{ premium: 71 }]);
  });
  it("quotes a staff -- base 80 G, premium 93 G", () => {
    expect(resultsFor(0, quote({ type: "staff" }))).toEqual([{ premium: 93 }]);
  });
  it("quotes a potion -- base 40 G, premium 49 G", () => {
    expect(resultsFor(0, quote({ type: "potion" }))).toEqual([{ premium: 49 }]);
  });
  it("quotes a rune -- base 25 G, 32.5 G rounded up to 33 G", () => {
    expect(resultsFor(0, quote({ type: "rune" }))).toEqual([{ premium: 33 }]);
  });
  it("quotes a moonstone -- base 25 G, 32.5 G rounded up to 33 G", () => {
    expect(resultsFor(0, quote({ type: "moonstone" }))).toEqual([{ premium: 33 }]);
  });
  it("quotes 2 runes -- base 50 G, premium 60 G", () => {
    expect(resultsFor(0, quote({ type: "rune" }, { type: "rune" }))).toEqual([{ premium: 60 }]);
  });
  it("quotes 3 runes as a building block -- base 60 G, premium 71 G", () => {
    expect(resultsFor(0, quote({ type: "rune" }, { type: "rune" }, { type: "rune" }))).toEqual([{ premium: 71 }]);
  });
  it("quotes 3 runes + 3 moonstones as two blocks -- base 120 G, premium 137 G", () => {
    const rune = { type: "rune" };
    const moonstone = { type: "moonstone" };
    expect(resultsFor(0, quote(rune, rune, rune, moonstone, moonstone, moonstone))).toEqual([{ premium: 137 }]);
  });
  it("rejects a quote with an unknown item type -- throws Error 'Unknown item type: broomstick'", () => {
    expect(() => resultsFor(0, quote({ type: "broomstick" }))).toThrow(new Error("Unknown item type: broomstick"));
  });
  it("adds 50 % surcharge for a cursed sword, newcomer -- premium 165 G", () => {
    const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    expect(resultsFor(0, quote(cursedSword))).toEqual([{ premium: 165 }]);
  });
  it("adds 30 % surcharge at exactly enchantment 5 -- sword premium 145 G", () => {
    expect(resultsFor(0, quote({ type: "sword", enchantment: 5 }))).toEqual([{ premium: 145 }]);
  });
  it("grants 20 % loyalty discount at exactly 2 years -- sword premium 95 G", () => {
    expect(resultsFor(2, quote({ type: "sword" }))).toEqual([{ premium: 95 }]);
  });
  it("grants 15 % discount on the second quote -- sword premium 100 G", () => {
    const sword = { type: "sword" };
    expect(resultsFor(0, quote(sword), quote(sword))).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  it("pays a regular sword damage of 500 G minus deductible -- payout 400 G, remaining cap 1600 G", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimResultFor([steelSword], { itemType: "sword", amount: 500 })).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("pays an amulet damage of 200 G -- payout 100 G, remaining cap 1100 G", () => {
    expect(claimResultFor([{ type: "amulet" }], { itemType: "amulet", amount: 200 })).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("pays a staff damage of 200 G -- payout 100 G, remaining cap 1500 G", () => {
    expect(claimResultFor([{ type: "staff" }], { itemType: "staff", amount: 200 })).toEqual({ payout: 100, remainingCap: 1500 });
  });
  it("pays a potion damage of 200 G -- payout 100 G, remaining cap 700 G", () => {
    expect(claimResultFor([{ type: "potion" }], { itemType: "potion", amount: 200 })).toEqual({ payout: 100, remainingCap: 700 });
  });
  it("pays a rune damage of 200 G -- payout 100 G, remaining cap 400 G", () => {
    expect(claimResultFor([{ type: "rune" }], { itemType: "rune", amount: 200 })).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("pays a moonstone damage of 200 G -- payout 100 G, remaining cap 400 G", () => {
    expect(claimResultFor([{ type: "moonstone" }], { itemType: "moonstone", amount: 200 })).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("applies the deductible per damaged item: sword 500 G + amulet 300 G -- payout 600 G, remaining cap 2600 G", () => {
    expect(
      claimResultFor(
        [{ type: "sword" }, { type: "amulet" }],
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ),
    ).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("reimburses 50 % for a steel sword with enchantment 9, damage 1000 G -- payout 400 G", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claimResultFor([steelSword], { itemType: "sword", amount: 1000 })).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("rounds a payout of 350.5 G down -- payout 350 G, remaining cap 1650 G", () => {
    const enchantedSword = { type: "sword", enchantment: 9 };
    expect(claimResultFor([enchantedSword], { itemType: "sword", amount: 901 })).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("pays nothing for a damage below the deductible (50 G) -- payout 0 G, remaining cap 2000 G", () => {
    expect(claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 50 })).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("exhausts the cap over two claims of 1500 G -- 1400 G / 600 G left, then 600 G / 0 G left", () => {
    const damage = { itemType: "sword", amount: 1500 };
    const [, firstClaim, secondClaim] = resultsFor(0, quote({ type: "sword" }), claim(0, damage), claim(0, damage));
    expect(firstClaim).toEqual({ payout: 1400, remainingCap: 600 });
    expect(secondClaim).toEqual({ payout: 600, remainingCap: 0 });
  });
  it("rejects a damage to an item not on the policy -- throws Error 'Item not covered by policy: amulet'", () => {
    expect(() => claimResultFor([{ type: "sword" }], { itemType: "amulet", amount: 500 })).toThrow(
      new Error("Item not covered by policy: amulet"),
    );
  });
  it("rejects two sword damages when one sword is insured -- throws Error 'Item not covered by policy: sword'", () => {
    const damage = { itemType: "sword", amount: 500 };
    expect(() => claimResultFor([{ type: "sword" }], damage, damage)).toThrow(new Error("Item not covered by policy: sword"));
  });
  it("rejects a negative damage amount -- throws Error 'Invalid damage amount: -200'", () => {
    expect(() => claimResultFor([{ type: "sword" }], { itemType: "sword", amount: -200 })).toThrow(
      new Error("Invalid damage amount: -200"),
    );
  });
  it("rejects a claim whose policy is not an earlier quote step -- throws Error 'Unknown policy: 1'", () => {
    const damage = { itemType: "sword", amount: 500 };
    expect(() => resultsFor(0, quote({ type: "sword" }), claim(0, damage), claim(1, damage))).toThrow(
      new Error("Unknown policy: 1"),
    );
  });

  describe("validation", () => {
    it("quotes 4 runes without block -- base 100 G, premium 115 G", () => {
      expect(resultsFor(0, quote(...Array(4).fill({ type: "rune" })))).toEqual([{ premium: 115 }]);
    });
    it("quotes 7 runes without block -- base 175 G, 197.5 G rounded up to 198 G", () => {
      expect(resultsFor(0, quote(...Array(7).fill({ type: "rune" })))).toEqual([{ premium: 198 }]);
    });
    it("quotes 2 runes + 1 moonstone without block -- base 75 G, 87.5 G rounded up to 88 G", () => {
      expect(resultsFor(0, quote({ type: "rune" }, { type: "rune" }, { type: "moonstone" }))).toEqual([{ premium: 88 }]);
    });
    it("limits the cursed surcharge to the cursed item: cursed sword + plain amulet -- premium 231 G", () => {
      expect(resultsFor(0, quote({ type: "sword", cursed: true }, { type: "amulet" }))).toEqual([{ premium: 231 }]);
    });
    it("adds no enchantment surcharge at enchantment 4 -- sword premium 115 G", () => {
      expect(resultsFor(0, quote({ type: "sword", enchantment: 4 }))).toEqual([{ premium: 115 }]);
    });
    it("adds only the curse surcharge to a cursed sword with enchantment 4 -- premium 165 G", () => {
      expect(resultsFor(0, quote({ type: "sword", enchantment: 4, cursed: true }))).toEqual([{ premium: 165 }]);
    });
    it("adds both surcharges to a cursed sword with enchantment 5 -- premium 195 G", () => {
      expect(resultsFor(0, quote({ type: "sword", enchantment: 5, cursed: true }))).toEqual([{ premium: 195 }]);
    });
    it("grants no loyalty discount at 1 year -- sword premium 115 G", () => {
      expect(resultsFor(1, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
    });
    it("combines all modifiers for a 3-year customer's second quote of a cursed sword, enchantment 7 -- premium 160 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      expect(resultsFor(3, quote({ type: "amulet" }), quote(cursedSword))[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on the third quote as well -- sword premium 100 G", () => {
      const sword = { type: "sword" };
      expect(resultsFor(0, quote(sword), quote(sword), quote(sword))[2]).toEqual({ premium: 100 });
    });
    it("applies the 50 % clause to a dragon-material sword at exactly enchantment 8, damage 1000 G -- payout 400 G", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimResultFor([dragonSword], { itemType: "sword", amount: 1000 })).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("applies the 50 % clause to a dragon-material sword with enchantment 9, damage 1000 G -- payout 400 G", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimResultFor([dragonSword], { itemType: "sword", amount: 1000 })).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("fully reimburses a dragon-material sword with enchantment 5, damage 800 G -- payout 700 G", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimResultFor([dragonSword], { itemType: "sword", amount: 800 })).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("fully reimburses a steel sword with enchantment 7, damage 1000 G -- payout 900 G", () => {
      const steelSword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimResultFor([steelSword], { itemType: "sword", amount: 1000 })).toEqual({ payout: 900, remainingCap: 1100 });
    });
    it("rounds only the final payout: two enchantment-9 swords with 901 G each -- payout 701 G", () => {
      const enchantedSword = { type: "sword", enchantment: 9 };
      const damage = { itemType: "sword", amount: 901 };
      expect(claimResultFor([enchantedSword, enchantedSword], damage, damage)).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it("does not offset other damages by an unused deductible: sword 500 G + amulet 50 G -- payout 400 G", () => {
      expect(
        claimResultFor(
          [{ type: "sword" }, { type: "amulet" }],
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 50 },
        ),
      ).toEqual({ payout: 400, remainingCap: 2800 });
    });
    it("matches same-type damages to the insured items in order: swords with enchantment 3 and 9, 1000 G each -- payout 1300 G", () => {
      const damage = { itemType: "sword", amount: 1000 };
      const swords = [{ type: "sword", enchantment: 3 }, { type: "sword", enchantment: 9 }];
      expect(claimResultFor(swords, damage, damage)).toEqual({ payout: 1300, remainingCap: 2700 });
    });
    it("covers two swords with cap 4000 G, each damage with its own deductible: 2 x 500 G -- payout 800 G, remaining cap 3200 G", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResultFor([{ type: "sword" }, { type: "sword" }], damage, damage)).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("limits a single claim to the cap: sword damage 3000 G -- payout 2000 G, remaining cap 0 G", () => {
      expect(claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 3000 })).toEqual({ payout: 2000, remainingCap: 0 });
    });
    it("ignores premium modifiers for the cap: cursed sword, damage 500 G -- remaining cap 1600 G", () => {
      const cursedSword = { type: "sword", cursed: true };
      expect(claimResultFor([cursedSword], { itemType: "sword", amount: 500 })).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("ignores the block discount for the insurance sum: sword + 3 runes, sword damage 500 G -- remaining cap 3100 G", () => {
      const rune = { type: "rune" };
      expect(claimResultFor([{ type: "sword" }, rune, rune, rune], { itemType: "sword", amount: 500 })).toEqual({
        payout: 400,
        remainingCap: 3100,
      });
    });
    it("keeps caps separate per policy and refers to policies by step index: claim on policy 2 (amulet) -- payout 100 G, remaining cap 1100 G", () => {
      const results = resultsFor(
        0,
        quote({ type: "sword" }),
        claim(0, { itemType: "sword", amount: 500 }),
        quote({ type: "amulet" }),
        claim(2, { itemType: "amulet", amount: 200 }),
      );
      expect(results[3]).toEqual({ payout: 100, remainingCap: 1100 });
    });
    it("rejects a damage with an unknown item type -- throws Error 'Item not covered by policy: broomstick'", () => {
      expect(() => claimResultFor([{ type: "sword" }], { itemType: "broomstick", amount: 500 })).toThrow(
        new Error("Item not covered by policy: broomstick"),
      );
    });
  });
});
