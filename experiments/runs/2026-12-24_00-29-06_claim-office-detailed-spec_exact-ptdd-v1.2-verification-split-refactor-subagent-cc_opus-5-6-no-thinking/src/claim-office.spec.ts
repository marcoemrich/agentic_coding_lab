import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";
import type { Damage, Item } from "./scenario.js";

const SWORD = { type: "sword" };
const AMULET = { type: "amulet" };
const STAFF = { type: "staff" };
const POTION = { type: "potion" };
const RUNE = { type: "rune" };
const MOONSTONE = { type: "moonstone" };
const ONE_OF_EACH_TYPE = [SWORD, AMULET, STAFF, POTION, RUNE, MOONSTONE];

function premiumOf(items: Item[], yearsWithMHPCO = 0): number {
  const { results } = processScenario({
    customer: { yearsWithMHPCO },
    steps: [{ op: "quote", items }],
  });
  return (results[0] as { premium: number }).premium;
}

function claimOn(items: Item[], ...claims: Damage[][]) {
  const { results } = processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({
        op: "claim" as const,
        policy: 0,
        incident: { cause: "fire", damages },
      })),
    ],
  });
  return results.slice(1);
}

describe("Claim Office", () => {
  it("quotes an empty item list at the processing fee only -- premium 5", () => {
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [] }],
    });

    expect(results).toEqual([{ premium: 5 }]);
  });
  it("quotes a plain sword: base premium, first-insurance surcharge, fee -- 100 + 10 + 5 = 115", () => {
    expect(premiumOf([SWORD])).toBe(115);
  });
  it("quotes the sum of the base premiums of one item of each type -- 330 + 33 + 5 = 368", () => {
    expect(premiumOf(ONE_OF_EACH_TYPE)).toBe(368);
  });
  it("rounds the final premium up -- one rune: 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumOf([RUNE])).toBe(33);
  });
  it("charges three runes the block price -- 60 + 6 + 5 = 71", () => {
    expect(premiumOf([RUNE, RUNE, RUNE])).toBe(71);
  });
  it("charges three moonstones the block price -- 60 + 6 + 5 = 71", () => {
    expect(premiumOf([MOONSTONE, MOONSTONE, MOONSTONE])).toBe(71);
  });
  it("adds a 50 % risk surcharge for a cursed item -- sword: 100 + 50 + 10 + 5 = 165", () => {
    expect(premiumOf([{ ...SWORD, cursed: true }])).toBe(165);
  });
  it("adds a 30 % risk surcharge from enchantment level 5 -- sword: 100 + 30 + 10 + 5 = 145", () => {
    expect(premiumOf([{ ...SWORD, enchantment: 5 }])).toBe(145);
  });
  it("grants a 20 % loyalty discount from 2 years with MHPCO -- sword: 100 - 20 + 10 + 5 = 95", () => {
    expect(premiumOf([SWORD], 2)).toBe(95);
  });
  it("grants a 15 % follow-up discount on the second quote -- sword: 100 + 10 - 15 + 5 = 100", () => {
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [SWORD] },
        { op: "quote", items: [SWORD] },
      ],
    });

    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("reimburses a damage minus the 100 G deductible and reduces the cap -- sword, 500 -> payout 400, remaining cap 1600", () => {
    expect(claimOn([SWORD], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("sets the cap to twice the insurance sum of all covered items -- one of each type: 2 * 3300 - 100 = 6500", () => {
    expect(claimOn(ONE_OF_EACH_TYPE, [{ itemType: "sword", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 6500 },
    ]);
  });
  it("sums the damages of a claim, deducting 100 G per entry -- 300 + 250 -> 200 + 150 = 350", () => {
    expect(
      claimOn(
        [SWORD, AMULET],
        [
          { itemType: "sword", amount: 300 },
          { itemType: "amulet", amount: 250 },
        ],
      ),
    ).toEqual([{ payout: 350, remainingCap: 2850 }]);
  });
  it("reimburses 50 % from enchantment level 8, before the deductible -- 500 -> 250 - 100 = 150", () => {
    const enchantedSword = { ...SWORD, enchantment: 8 };

    expect(claimOn([enchantedSword], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 150, remainingCap: 1850 },
    ]);
  });
  it("never reimburses a negative amount for a damage below the deductible (chosen reading) -- 50 and 300 -> 0 + 200 = 200", () => {
    expect(
      claimOn(
        [SWORD, AMULET],
        [
          { itemType: "sword", amount: 50 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual([{ payout: 200, remainingCap: 3000 }]);
  });
  it("rounds the final payout down -- enchantment 8, 301 -> 150.5 - 100 = 50.5 -> 50", () => {
    const enchantedSword = { ...SWORD, enchantment: 8 };

    expect(claimOn([enchantedSword], [{ itemType: "sword", amount: 301 }])).toEqual([
      { payout: 50, remainingCap: 1950 },
    ]);
  });
  it("limits the payout to the cap -- sword, 2500 -> payout 2000, remaining cap 0", () => {
    expect(claimOn([SWORD], [{ itemType: "sword", amount: 2500 }])).toEqual([
      { payout: 2000, remainingCap: 0 },
    ]);
  });
  it("carries the remaining cap over to later claims -- sword, 1500 then 1000 -> 1400/600 then 600/0", () => {
    expect(
      claimOn(
        [SWORD],
        [{ itemType: "sword", amount: 1500 }],
        [{ itemType: "sword", amount: 1000 }],
      ),
    ).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("matches damages of one type to the insured items of that type in listed order (chosen reading) -- enchanted 8 and plain sword, 500 and 300 -> 150 + 200 = 350", () => {
    const enchantedSword = { ...SWORD, enchantment: 8 };

    expect(
      claimOn(
        [enchantedSword, SWORD],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "sword", amount: 300 },
        ],
      ),
    ).toEqual([{ payout: 350, remainingCap: 3650 }]);
  });
  it("throws an error naming the type when a quote contains an unknown item type (chosen contract)", () => {
    expect(() => premiumOf([SWORD, { type: "broomstick" }])).toThrow("broomstick");
  });
  it("throws an error naming the type when a damaged item type is not covered by the policy (chosen contract)", () => {
    expect(() => claimOn([SWORD], [{ itemType: "amulet", amount: 200 }])).toThrow("amulet");
  });
  it("throws an error when a damage amount is negative (chosen contract)", () => {
    expect(() => claimOn([SWORD], [{ itemType: "sword", amount: -1 }])).toThrow("-1");
  });
  it("throws an error when a claim refers to a step that created no policy (chosen reading)", () => {
    const claimWithoutPolicy = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote" as const, items: [SWORD] },
        {
          op: "claim" as const,
          policy: 3,
          incident: { cause: "fire", damages: [{ itemType: "sword", amount: 200 }] },
        },
      ],
    };

    expect(() => processScenario(claimWithoutPolicy)).toThrow("No policy was created by step 3");
  });
  describe("validation", () => {
    it("quotes a single amulet -- 60 + 6 + 5 = 71", () => {
      expect(premiumOf([AMULET])).toBe(71);
    });
    it("quotes a single staff -- 80 + 8 + 5 = 93", () => {
      expect(premiumOf([STAFF])).toBe(93);
    });
    it("quotes a single potion -- 40 + 4 + 5 = 49", () => {
      expect(premiumOf([POTION])).toBe(49);
    });
    it("quotes a single moonstone -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
      expect(premiumOf([MOONSTONE])).toBe(33);
    });
    it("charges two runes individually -- 50 + 5 + 5 = 60", () => {
      expect(premiumOf([RUNE, RUNE])).toBe(60);
    });
    it("charges four runes individually, without splitting off a block -- 100 + 10 + 5 = 115", () => {
      expect(premiumOf([RUNE, RUNE, RUNE, RUNE])).toBe(115);
    });
    it("charges six runes individually -- 150 + 15 + 5 = 170", () => {
      expect(premiumOf([RUNE, RUNE, RUNE, RUNE, RUNE, RUNE])).toBe(170);
    });
    it("does not form a block from two runes and a moonstone -- 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(premiumOf([RUNE, RUNE, MOONSTONE])).toBe(88);
    });
    it("forms one block of runes and one block of moonstones -- 120 + 12 + 5 = 137", () => {
      expect(premiumOf([RUNE, MOONSTONE, RUNE, MOONSTONE, RUNE, MOONSTONE])).toBe(137);
    });
    it("does not form a block from three swords -- 300 + 30 + 5 = 335", () => {
      expect(premiumOf([SWORD, SWORD, SWORD])).toBe(335);
    });
    it("forms a block from three runes that differ in material -- 60 + 6 + 5 = 71", () => {
      expect(premiumOf([RUNE, { ...RUNE, material: "silver" }, { ...RUNE, material: "dragon" }])).toBe(71);
    });
    it("adds no surcharge at enchantment level 4 -- sword: 115", () => {
      expect(premiumOf([{ ...SWORD, enchantment: 4 }])).toBe(115);
    });
    it("adds both risk surcharges to a cursed sword of enchantment level 5 -- 100 + 50 + 30 + 10 + 5 = 195", () => {
      expect(premiumOf([{ ...SWORD, cursed: true, enchantment: 5 }])).toBe(195);
    });
    it("adds the risk surcharge on the affected item alone -- cursed sword and amulet: 160 + 50 + 16 + 5 = 231", () => {
      expect(premiumOf([{ ...SWORD, cursed: true }, { ...AMULET, cursed: false }])).toBe(231);
    });
    it("bases the surcharge of a cursed rune in a block on its individual base premium (chosen reading) -- 60 + 12.5 + 6 + 5 = 83.5 -> 84", () => {
      expect(premiumOf([{ ...RUNE, cursed: true }, RUNE, RUNE])).toBe(84);
    });
    it("grants no loyalty discount at 1 year -- sword: 115", () => {
      expect(premiumOf([SWORD], 1)).toBe(115);
    });
    it("combines loyalty and follow-up discounts without compounding -- sword: 100 - 20 + 10 - 15 + 5 = 80", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [
          { op: "quote", items: [SWORD] },
          { op: "quote", items: [SWORD] },
        ],
      });

      expect(results[1]).toEqual({ premium: 80 });
    });
    it("takes policy-wide modifiers from the base premium without risk surcharges -- 100 + 80 - 20 + 10 - 15 + 5 = 160", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [
          { op: "quote", items: [SWORD] },
          { op: "quote", items: [{ ...SWORD, cursed: true, enchantment: 5 }] },
        ],
      });

      expect(results[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on a third quote and after an intervening claim -- 100", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [SWORD] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [] } },
          { op: "quote", items: [SWORD] },
          { op: "quote", items: [SWORD] },
        ],
      });

      expect(results.slice(2)).toEqual([{ premium: 100 }, { premium: 100 }]);
    });
    it("caps by the insurance value of a single amulet -- 1200", () => {
      expect(claimOn([AMULET], [{ itemType: "amulet", amount: 5000 }])).toEqual([
        { payout: 1200, remainingCap: 0 },
      ]);
    });
    it("caps by the insurance value of a single staff -- 1600", () => {
      expect(claimOn([STAFF], [{ itemType: "staff", amount: 5000 }])).toEqual([
        { payout: 1600, remainingCap: 0 },
      ]);
    });
    it("caps by the insurance value of a single potion -- 800", () => {
      expect(claimOn([POTION], [{ itemType: "potion", amount: 5000 }])).toEqual([
        { payout: 800, remainingCap: 0 },
      ]);
    });
    it("caps by the insurance value of a single rune -- 500", () => {
      expect(claimOn([RUNE], [{ itemType: "rune", amount: 5000 }])).toEqual([
        { payout: 500, remainingCap: 0 },
      ]);
    });
    it("caps by the insurance value of a single moonstone -- 500", () => {
      expect(claimOn([MOONSTONE], [{ itemType: "moonstone", amount: 5000 }])).toEqual([
        { payout: 500, remainingCap: 0 },
      ]);
    });
    it("counts every item of the same type and ignores the block price in the cap -- three runes: 1500", () => {
      expect(claimOn([RUNE, RUNE, RUNE], [{ itemType: "rune", amount: 5000 }])).toEqual([
        { payout: 1500, remainingCap: 0 },
      ]);
    });
    it("ignores surcharges in the cap -- cursed sword of enchantment level 5: 2000", () => {
      const riskySword = { ...SWORD, cursed: true, enchantment: 5 };

      expect(claimOn([riskySword], [{ itemType: "sword", amount: 5000 }])).toEqual([
        { payout: 2000, remainingCap: 0 },
      ]);
    });
    it("reimburses fully at enchantment level 7 -- 500 -> 400", () => {
      const enchantedSword = { ...SWORD, enchantment: 7 };

      expect(claimOn([enchantedSword], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("reimburses dragon material fully -- 500 -> 400", () => {
      const dragonSword = { ...SWORD, material: "dragon" };

      expect(claimOn([dragonSword], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("lets the 50 % clause take precedence over dragon material -- enchantment 8: 500 -> 150", () => {
      const enchantedDragonSword = { ...SWORD, material: "dragon", enchantment: 8 };

      expect(claimOn([enchantedDragonSword], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 150, remainingCap: 1850 },
      ]);
    });
    it("applies the clause of the damaged item type -- amulet of enchantment level 8 beside a plain sword: 500 -> 150", () => {
      const enchantedAmulet = { ...AMULET, enchantment: 8 };

      expect(claimOn([SWORD, enchantedAmulet], [{ itemType: "amulet", amount: 500 }])).toEqual([
        { payout: 150, remainingCap: 3050 },
      ]);
    });
    it("reimburses a damaged component fully -- rune, 300 -> 200", () => {
      expect(claimOn([RUNE], [{ itemType: "rune", amount: 300 }])).toEqual([
        { payout: 200, remainingCap: 300 },
      ]);
    });
    it("keeps a separate cap per policy, referenced by step index across intervening claims", () => {
      const claimAgainst = (policy: number) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] },
      });
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [SWORD] },
          claimAgainst(0),
          { op: "quote", items: [SWORD, AMULET] },
          claimAgainst(2),
          claimAgainst(0),
        ],
      });

      expect(results).toEqual([
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { premium: 157 },
        { payout: 1400, remainingCap: 1800 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("throws an error when a damage entry has an unknown item type", () => {
      expect(() => claimOn([SWORD], [{ itemType: "broomstick", amount: 200 }])).toThrow("broomstick");
    });
    it("throws an error when a claim lists more damages of a type than the policy covers", () => {
      const swordDamage = { itemType: "sword", amount: 200 };

      expect(() => claimOn([SWORD, AMULET], [swordDamage, swordDamage])).toThrow("sword");
    });
    it("throws an error for an unknown type named like a built-in object property -- toString", () => {
      expect(() => premiumOf([{ type: "toString" }])).toThrow("toString");
    });
  });
});
