import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";
import type { ClaimStep, Damage, Item, QuoteStep, Step } from "./scenario.js";

const NEWCOMER_YEARS = 0;

const quote = (...items: Item[]): QuoteStep => ({ op: "quote", items });

const claim = (policy: number, ...damages: Damage[]): ClaimStep => ({
  op: "claim",
  policy,
  incident: { cause: "dragon attack", damages },
});

const run = (yearsWithMHPCO: number, ...steps: Step[]) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;

// Premiums are observed through a whole quote, so expected values include the
// 10 % first insurance surcharge and the 5 G fee unless stated otherwise.
// Rejections: the domain throws an Error.
describe("Claim Office", () => {
  it("quotes only the processing fee for an empty item list -- premium 5", () => {
    expect(run(NEWCOMER_YEARS, quote())).toEqual([{ premium: 5 }]);
  });
  it("quotes a plain sword -- 100 base + 10 first insurance + 5 fee = 115", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
  });
  it("quotes a plain amulet -- 60 + 6 + 5 = 71", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "amulet" }))).toEqual([{ premium: 71 }]);
  });
  it("quotes a plain staff -- 80 + 8 + 5 = 93", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "staff" }))).toEqual([{ premium: 93 }]);
  });
  it("quotes a plain potion -- 40 + 4 + 5 = 49", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "potion" }))).toEqual([{ premium: 49 }]);
  });
  it("quotes 2 runes at 25 each -- base 50, premium 60", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "rune" }, { type: "rune" }))).toEqual([{ premium: 60 }]);
  });
  it("quotes 2 moonstones at 25 each -- base 50, premium 60", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "moonstone" }, { type: "moonstone" }))).toEqual([{ premium: 60 }]);
  });
  it("quotes 3 runes as a building block -- base 60, premium 71", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "rune" }, { type: "rune" }, { type: "rune" }))).toEqual([{ premium: 71 }]);
  });
  it("rounds a premium up -- 7 runes, base 175, 197.5 becomes 198", () => {
    const sevenRunes = Array.from({ length: 7 }, () => ({ type: "rune" }));

    expect(run(NEWCOMER_YEARS, quote(...sevenRunes))).toEqual([{ premium: 198 }]);
  });
  it("adds a 50 % surcharge for a cursed sword (newcomer example) -- premium 165", () => {
    const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };

    expect(run(NEWCOMER_YEARS, quote(cursedSword))).toEqual([{ premium: 165 }]);
  });
  it("adds a 30 % surcharge for a sword with exactly enchantment 5 -- premium 145", () => {
    expect(run(NEWCOMER_YEARS, quote({ type: "sword", enchantment: 5 }))).toEqual([{ premium: 145 }]);
  });
  it("grants a 20 % loyalty discount at exactly 2 years -- plain sword, premium 95", () => {
    expect(run(2, quote({ type: "sword" }))).toEqual([{ premium: 95 }]);
  });
  it("grants a 15 % discount on the second contract -- plain sword, premium 100", () => {
    const plainSword = quote({ type: "sword" });

    expect(run(NEWCOMER_YEARS, plainSword, plainSword)).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("rejects a quote with an unknown item type (broomstick) -- throws an Error", () => {
    expect(() => run(NEWCOMER_YEARS, quote({ type: "broomstick" }))).toThrow(Error);
  });
  it("reimburses standard damage minus the deductible -- steel sword, damage 500, payout 400, remaining cap 1600", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 3 };

    const [, claimResult] = run(NEWCOMER_YEARS, quote(steelSword), claim(0, { itemType: "sword", amount: 500 }));

    expect(claimResult).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("caps a policy at twice the insurance value of its item -- amulet, damage 200, payout 100, remaining cap 1100", () => {
    const [, claimResult] = run(
      NEWCOMER_YEARS,
      quote({ type: "amulet" }),
      claim(0, { itemType: "amulet", amount: 200 }),
    );

    expect(claimResult).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("applies the deductible once per damaged item -- sword 500 and amulet 300, payout 600, remaining cap 2600", () => {
    const [, claimResult] = run(
      NEWCOMER_YEARS,
      quote({ type: "sword" }, { type: "amulet" }),
      claim(0, { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }),
    );

    expect(claimResult).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("reduces a payout to the remaining cap -- two claims of 1500 on a sword, payouts 1400 then 600, remaining 600 then 0", () => {
    const heavyClaim = claim(0, { itemType: "sword", amount: 1500 });

    const [, first, second] = run(NEWCOMER_YEARS, quote({ type: "sword" }), heavyClaim, heavyClaim);

    expect(first).toEqual({ payout: 1400, remainingCap: 600 });
    expect(second).toEqual({ payout: 600, remainingCap: 0 });
  });
  it("reimburses 50 % for highly enchanted items -- steel sword enchantment 9, damage 1000, payout 400", () => {
    const [, claimResult] = run(
      NEWCOMER_YEARS,
      quote({ type: "sword", material: "steel", enchantment: 9 }),
      claim(0, { itemType: "sword", amount: 1000 }),
    );

    expect(claimResult).toMatchObject({ payout: 400 });
  });
  it("rounds a payout down -- 350.5 becomes 350", () => {
    const [, claimResult] = run(
      NEWCOMER_YEARS,
      quote({ type: "sword", enchantment: 9 }),
      claim(0, { itemType: "sword", amount: 901 }),
    );

    expect(claimResult).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("pays nothing for damage below the deductible (reading: never a negative payout) -- damage 50, payout 0", () => {
    const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "sword" }), claim(0, { itemType: "sword", amount: 50 }));

    expect(claimResult).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("rejects damage to an item that is not part of the policy -- throws an Error", () => {
    const uninsuredAmulet = claim(0, { itemType: "amulet", amount: 200 });

    expect(() => run(NEWCOMER_YEARS, quote({ type: "sword" }), uninsuredAmulet)).toThrow(Error);
  });
  it("rejects more damages of a type than insured items -- throws an Error", () => {
    const swordDamage = { itemType: "sword", amount: 500 };

    expect(() => run(NEWCOMER_YEARS, quote({ type: "sword" }), claim(0, swordDamage, swordDamage))).toThrow(Error);
  });
  it("rejects a negative damage amount -- throws an Error", () => {
    const negativeClaim = claim(0, { itemType: "sword", amount: -200 });

    expect(() => run(NEWCOMER_YEARS, quote({ type: "sword" }), negativeClaim)).toThrow(Error);
  });
  it("rejects a claim whose policy index is not an earlier quote step -- throws an Error", () => {
    const claimOnMissingPolicy = claim(1, { itemType: "sword", amount: 500 });

    expect(() => run(NEWCOMER_YEARS, quote({ type: "sword" }), claimOnMissingPolicy)).toThrow(/policy/i);
  });
  describe("validation", () => {
    it("does not form a block of main items -- 3 swords, base 300, premium 335", () => {
      const sword = { type: "sword" };

      expect(run(NEWCOMER_YEARS, quote(sword, sword, sword))).toEqual([{ premium: 335 }]);
    });
    it("quotes 4 runes without a block -- base 100, premium 115", () => {
      const rune = { type: "rune" };

      expect(run(NEWCOMER_YEARS, quote(rune, rune, rune, rune))).toEqual([{ premium: 115 }]);
    });
    it("does not mix component types in a block -- 2 runes + 1 moonstone, base 75, premium 88", () => {
      const mixedComponents = quote({ type: "rune" }, { type: "rune" }, { type: "moonstone" });

      expect(run(NEWCOMER_YEARS, mixedComponents)).toEqual([{ premium: 88 }]);
    });
    it("quotes two separate blocks -- 3 runes + 3 moonstones, base 120, premium 137", () => {
      const rune = { type: "rune" };
      const moonstone = { type: "moonstone" };

      expect(run(NEWCOMER_YEARS, quote(rune, moonstone, rune, moonstone, rune, moonstone))).toEqual([{ premium: 137 }]);
    });
    it("applies the cursed surcharge only to the cursed item -- cursed sword + plain amulet, premium 231", () => {
      const swordAndAmulet = quote({ type: "sword", cursed: true }, { type: "amulet" });

      expect(run(NEWCOMER_YEARS, swordAndAmulet)).toEqual([{ premium: 231 }]);
    });
    it("applies item surcharges to components too (reading) -- cursed rune, premium 45", () => {
      expect(run(NEWCOMER_YEARS, quote({ type: "rune", cursed: true }))).toEqual([{ premium: 45 }]);
    });
    it("applies both surcharges to a cursed sword with enchantment 5 -- premium 195", () => {
      expect(run(NEWCOMER_YEARS, quote({ type: "sword", enchantment: 5, cursed: true }))).toEqual([{ premium: 195 }]);
    });
    it("adds no enchantment surcharge at enchantment 4 -- premium 115", () => {
      expect(run(NEWCOMER_YEARS, quote({ type: "sword", enchantment: 4 }))).toEqual([{ premium: 115 }]);
    });
    it("adds only the cursed surcharge to a cursed sword with enchantment 4 -- premium 165", () => {
      expect(run(NEWCOMER_YEARS, quote({ type: "sword", enchantment: 4, cursed: true }))).toEqual([{ premium: 165 }]);
    });
    it("grants no loyalty discount at 1 year -- premium 115", () => {
      expect(run(1, quote({ type: "sword" }))).toEqual([{ premium: 115 }]);
    });
    it("combines all modifiers for a long-standing customer's second contract -- premium 160", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };

      const [, secondContract] = run(3, quote({ type: "amulet" }), quote(cursedSword));

      expect(secondContract).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on a third contract as well -- premium 100", () => {
      const plainSword = quote({ type: "sword" });

      const [, , thirdContract] = run(NEWCOMER_YEARS, plainSword, plainSword, plainSword);

      expect(thirdContract).toEqual({ premium: 100 });
    });
    it("halves damage at exactly enchantment 8 despite dragon material -- damage 1000, payout 400", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(dragonSword), claim(0, { itemType: "sword", amount: 1000 }));

      expect(claimResult).toMatchObject({ payout: 400 });
    });
    it("lets the 50 % rule win over dragon material -- enchantment 9, damage 1000, payout 400", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 9 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(dragonSword), claim(0, { itemType: "sword", amount: 1000 }));

      expect(claimResult).toMatchObject({ payout: 400 });
    });
    it("fully reimburses dragon material below enchantment 8 -- enchantment 5, damage 800, payout 700", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 5 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(dragonSword), claim(0, { itemType: "sword", amount: 800 }));

      expect(claimResult).toMatchObject({ payout: 700 });
    });
    it("fully reimburses at enchantment 7 -- steel sword, damage 1000, payout 900", () => {
      const steelSword = { type: "sword", material: "steel", enchantment: 7 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(steelSword), claim(0, { itemType: "sword", amount: 1000 }));

      expect(claimResult).toMatchObject({ payout: 900 });
    });
    it("reimburses a damaged rune insured at 250 -- damage 200, payout 100, remaining cap 400", () => {
      const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "rune" }), claim(0, { itemType: "rune", amount: 200 }));

      expect(claimResult).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("insures a moonstone at 250 -- damage 200, payout 100, remaining cap 400", () => {
      const moonstoneClaim = claim(0, { itemType: "moonstone", amount: 200 });

      const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "moonstone" }), moonstoneClaim);

      expect(claimResult).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("insures a staff at 800 -- damage 200, payout 100, remaining cap 1500", () => {
      const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "staff" }), claim(0, { itemType: "staff", amount: 200 }));

      expect(claimResult).toEqual({ payout: 100, remainingCap: 1500 });
    });
    it("insures a potion at 400 -- damage 200, payout 100, remaining cap 700", () => {
      const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "potion" }), claim(0, { itemType: "potion", amount: 200 }));

      expect(claimResult).toEqual({ payout: 100, remainingCap: 700 });
    });
    it("treats two damaged swords as separate damages -- 500 each, payout 800, remaining cap 3200", () => {
      const sword = { type: "sword" };
      const swordDamage = { itemType: "sword", amount: 500 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(sword, sword), claim(0, swordDamage, swordDamage));

      expect(claimResult).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("matches damages of one type to insured items in policy order (reading) -- swords enchantment 9 and 3, damages 1000 and 500, payout 800", () => {
      const [, claimResult] = run(
        NEWCOMER_YEARS,
        quote({ type: "sword", enchantment: 9 }, { type: "sword", enchantment: 3 }),
        claim(0, { itemType: "sword", amount: 1000 }, { itemType: "sword", amount: 500 }),
      );

      expect(claimResult).toMatchObject({ payout: 800 });
    });
    it("does not raise the cap through premium modifiers -- cursed sword, damage 500, remaining cap 1600", () => {
      const cursedSword = { type: "sword", cursed: true };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(cursedSword), claim(0, { itemType: "sword", amount: 500 }));

      expect(claimResult).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("ignores the block discount in the insurance sum -- sword + 3 runes, sword damage 500, remaining cap 3100", () => {
      const rune = { type: "rune" };
      const swordClaim = claim(0, { itemType: "sword", amount: 500 });

      const [, claimResult] = run(NEWCOMER_YEARS, quote({ type: "sword" }, rune, rune, rune), swordClaim);

      expect(claimResult).toEqual({ payout: 400, remainingCap: 3100 });
    });
    it("rounds only the final payout -- two damages of 350.5 after deductible, payout 701", () => {
      const enchantedSword = { type: "sword", enchantment: 9 };
      const oddDamage = { itemType: "sword", amount: 901 };

      const [, claimResult] = run(NEWCOMER_YEARS, quote(enchantedSword, enchantedSword), claim(0, oddDamage, oddDamage));

      expect(claimResult).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it("keeps a separate cap per policy -- claim on second policy unaffected by the first", () => {
      const swordQuote = quote({ type: "sword" });
      const swordDamage = { itemType: "sword", amount: 1500 };

      const results = run(NEWCOMER_YEARS, swordQuote, claim(0, swordDamage), swordQuote, claim(2, swordDamage));

      expect(results[3]).toEqual({ payout: 1400, remainingCap: 600 });
    });
    it("rejects damage to an unknown item type -- throws an Error", () => {
      const broomstickClaim = claim(0, { itemType: "broomstick", amount: 200 });

      expect(() => run(NEWCOMER_YEARS, quote({ type: "sword" }), broomstickClaim)).toThrow(Error);
    });
  });
});
