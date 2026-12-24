import { describe, expect, it } from "vitest";
import type { Item } from "./catalogue.js";
import type { Damage } from "./claim.js";
import { processScenario, type ClaimStep, type QuoteStep } from "./claim-office.js";

function premiumOf(items: Item[], yearsWithMHPCO = 0) {
  const [result] = processScenario({
    customer: { yearsWithMHPCO },
    steps: [{ op: "quote", items }],
  });
  return (result as { premium: number }).premium;
}

function claimStep(policy: number, damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function claimOn(items: Item[], damages: Damage[]) {
  const [, result] = processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [{ op: "quote", items }, claimStep(0, damages)],
  });
  return result;
}

describe("MHPCO claim office", () => {
  it("quotes an empty item list -- processing fee only, 5 G", () => {
    expect(premiumOf([])).toBe(5);
  });
  it("quotes a sword -- 100 + 10 % first insurance + 5 = 115 G", () => {
    expect(premiumOf([{ type: "sword" }])).toBe(115);
  });
  it("quotes an amulet -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf([{ type: "amulet" }])).toBe(71);
  });
  it("quotes a staff -- 80 + 8 + 5 = 93 G", () => {
    expect(premiumOf([{ type: "staff" }])).toBe(93);
  });
  it("quotes a potion -- 40 + 4 + 5 = 49 G", () => {
    expect(premiumOf([{ type: "potion" }])).toBe(49);
  });
  it("quotes a rune and rounds the premium up -- 25 + 2.5 + 5 = 32.5 -> 33 G", () => {
    expect(premiumOf([{ type: "rune" }])).toBe(33);
  });
  it("quotes a moonstone -- 25 + 2.5 + 5 = 32.5 -> 33 G", () => {
    expect(premiumOf([{ type: "moonstone" }])).toBe(33);
  });
  it("sums the base premiums of a sword and an amulet -- 160 + 16 + 5 = 181 G", () => {
    expect(premiumOf([{ type: "sword" }, { type: "amulet" }])).toBe(181);
  });
  it("charges three runes as a building block -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
  });
  it("charges three moonstones as a building block -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf([{ type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" }])).toBe(71);
  });
  it("adds 50 % risk surcharge for a cursed sword -- 100 + 50 + 10 + 5 = 165 G", () => {
    expect(premiumOf([{ type: "sword", cursed: true }])).toBe(165);
  });
  it("adds 30 % risk surcharge for a sword with enchantment 5 -- 100 + 30 + 10 + 5 = 145 G", () => {
    expect(premiumOf([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("grants 20 % loyalty discount at 2 years -- sword 100 + 10 - 20 + 5 = 95 G", () => {
    expect(premiumOf([{ type: "sword" }], 2)).toBe(95);
  });
  it("grants 15 % follow-up discount on the second quote -- sword 115 G, then 100 + 10 - 15 + 5 = 100 G", () => {
    const sword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };

    const results = processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [sword, sword] });

    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("throws an Error for a quote with an unknown item type (reading: domain signals invalid input by throwing)", () => {
    expect(() => premiumOf([{ type: "broomstick" }])).toThrow(Error);
  });
  it("pays an amulet damage minus the deductible -- 200 - 100 = 100 G, remaining cap 1200 - 100 = 1100 G", () => {
    expect(claimOn([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });
  it("caps a sword policy at twice 1000 G -- damage 200 pays 100 G, remaining cap 1900 G", () => {
    expect(claimOn([{ type: "sword" }], [{ itemType: "sword", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 1900,
    });
  });
  it("caps a staff policy at twice 800 G -- damage 200 pays 100 G, remaining cap 1500 G", () => {
    expect(claimOn([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 1500,
    });
  });
  it("caps a potion policy at twice 400 G -- damage 200 pays 100 G, remaining cap 700 G", () => {
    expect(claimOn([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 700,
    });
  });
  it("caps a rune policy at twice 250 G -- damage 200 pays 100 G, remaining cap 400 G", () => {
    expect(claimOn([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("caps a moonstone policy at twice 250 G -- damage 200 pays 100 G, remaining cap 400 G", () => {
    expect(claimOn([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("sums the insurance values of all items -- sword + sword + amulet, damage 200 pays 100 G, remaining cap 5200 - 100 = 5100 G", () => {
    const items = [{ type: "sword" }, { type: "sword" }, { type: "amulet" }];

    expect(claimOn(items, [{ itemType: "sword", amount: 200 }])).toEqual({
      payout: 100,
      remainingCap: 5100,
    });
  });
  it("reimburses 50 % at enchantment 8 before the deductible -- 500 / 2 - 100 = 150 G, remaining cap 1850 G", () => {
    expect(
      claimOn([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 500 }]),
    ).toEqual({ payout: 150, remainingCap: 1850 });
  });
  it("rounds the payout down -- 333 / 2 - 100 = 66.5 -> 66 G, remaining cap 1934 G", () => {
    expect(
      claimOn([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 333 }]),
    ).toEqual({ payout: 66, remainingCap: 1934 });
  });
  it("reimburses 0 G for a damage below the deductible (reading: never negative) -- damage 50, remaining cap 2000 G", () => {
    expect(claimOn([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });
  it("subtracts the deductible once per damage entry -- sword 300 + amulet 200 pays 200 + 100 = 300 G, remaining cap 2900 G", () => {
    expect(
      claimOn(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 300 },
          { itemType: "amulet", amount: 200 },
        ],
      ),
    ).toEqual({ payout: 300, remainingCap: 2900 });
  });
  it("assesses the n-th damage of a type against the n-th insured item of that type (reading) -- swords enchanted 8 and plain, 400 each pays 100 + 300 = 400 G, remaining cap 3600 G", () => {
    expect(
      claimOn(
        [{ type: "sword", enchantment: 8 }, { type: "sword" }],
        [
          { itemType: "sword", amount: 400 },
          { itemType: "sword", amount: 400 },
        ],
      ),
    ).toEqual({ payout: 400, remainingCap: 3600 });
  });
  it("limits the payout to the cap -- sword damage 3000 pays 2000 G, remaining cap 0 G", () => {
    expect(claimOn([{ type: "sword" }], [{ itemType: "sword", amount: 3000 }])).toEqual({
      payout: 2000,
      remainingCap: 0,
    });
  });
  it("reduces the cap over successive claims -- sword 1500 pays 1400 G (600 left), then 1500 pays 600 G (0 left)", () => {
    const results = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        claimStep(0, [{ itemType: "sword", amount: 1500 }]),
        claimStep(0, [{ itemType: "sword", amount: 1500 }]),
      ],
    });

    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("throws an Error for a negative damage amount", () => {
    expect(() => claimOn([{ type: "sword" }], [{ itemType: "sword", amount: -1 }])).toThrow(Error);
  });

  describe("validation", () => {
    it("charges three swords individually, main items form no block -- 300 + 30 + 5 = 335 G", () => {
      expect(premiumOf([{ type: "sword" }, { type: "sword" }, { type: "sword" }])).toBe(335);
    });
    it("charges two runes and a moonstone individually -- 75 + 7.5 + 5 = 87.5 -> 88 G", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(88);
    });
    it("charges four runes individually -- 100 + 10 + 5 = 115 G", () => {
      expect(premiumOf(Array(4).fill({ type: "rune" }))).toBe(115);
    });
    it("charges six runes individually -- 150 + 15 + 5 = 170 G", () => {
      expect(premiumOf(Array(6).fill({ type: "rune" }))).toBe(170);
    });
    it("charges a rune block and a moonstone block together -- 120 + 12 + 5 = 137 G", () => {
      const runes = Array(3).fill({ type: "rune" });
      const moonstones = Array(3).fill({ type: "moonstone" });

      expect(premiumOf([...runes, ...moonstones])).toBe(137);
    });
    it("adds both risk surcharges for a cursed sword with enchantment 5 -- 100 + 50 + 30 + 10 + 5 = 195 G", () => {
      expect(premiumOf([{ type: "sword", cursed: true, enchantment: 5 }])).toBe(195);
    });
    it("adds no surcharge for enchantment 4 and cursed false -- sword 115 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4, cursed: false }])).toBe(115);
    });
    it("takes the risk surcharge of the affected item only -- cursed sword + amulet 160 + 50 + 16 + 5 = 231 G", () => {
      expect(premiumOf([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });
    it("takes a risk surcharge of a block member from its individual base premium (reading) -- 3 runes, one cursed 60 + 12.5 + 6 + 5 = 83.5 -> 84 G", () => {
      expect(premiumOf([{ type: "rune", cursed: true }, { type: "rune" }, { type: "rune" }])).toBe(84);
    });
    it("grants no loyalty discount at 1 year -- sword 115 G", () => {
      expect(premiumOf([{ type: "sword" }], 1)).toBe(115);
    });
    it("adds and subtracts all modifiers without compounding -- 2nd quote, 5 years, cursed enchanted sword 100 + 50 + 30 + 10 - 20 - 15 + 5 = 160 G", () => {
      const results = processScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: "quote", items: [] },
          { op: "quote", items: [{ type: "sword", cursed: true, enchantment: 5 }] },
        ],
      });

      expect(results[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount once on a third quote -- sword 100 G", () => {
      const sword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };

      const results = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [sword, sword, sword],
      });

      expect(results[2]).toEqual({ premium: 100 });
    });
    it("does not count claims as earlier quotes and keeps result order -- quote 115 G, claim, quote 100 G", () => {
      const sword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };

      const results = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [sword, claimStep(0, [{ itemType: "sword", amount: 200 }]), sword],
      });

      expect(results).toEqual([
        { premium: 115 },
        { payout: 100, remainingCap: 1900 },
        { premium: 100 },
      ]);
    });
    it("charges the fee without percentages on an empty follow-up quote of a loyal customer -- 5 G", () => {
      const results = processScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          { op: "quote", items: [] },
        ],
      });

      expect(results[1]).toEqual({ premium: 5 });
    });
    it("reimburses fully at enchantment 7 -- 500 - 100 = 400 G, remaining cap 1600 G", () => {
      expect(
        claimOn([{ type: "sword", enchantment: 7 }], [{ itemType: "sword", amount: 500 }]),
      ).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("reimburses dragon material fully -- 500 - 100 = 400 G, remaining cap 1600 G", () => {
      expect(
        claimOn([{ type: "sword", material: "dragon" }], [{ itemType: "sword", amount: 500 }]),
      ).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("lets the 50 % clause take precedence over dragon material -- enchantment 8, 500 / 2 - 100 = 150 G", () => {
      expect(
        claimOn(
          [{ type: "sword", material: "dragon", enchantment: 8 }],
          [{ itemType: "sword", amount: 500 }],
        ),
      ).toEqual({ payout: 150, remainingCap: 1850 });
    });
    it("subtracts the deductible for each damage of the same type -- two swords 300 each pays 400 G, remaining cap 3600 G", () => {
      const damage = { itemType: "sword", amount: 300 };

      expect(claimOn([{ type: "sword" }, { type: "sword" }], [damage, damage])).toEqual({
        payout: 400,
        remainingCap: 3600,
      });
    });
    it("rounds only the final payout -- two swords enchanted 8, 333 each pays 66.5 + 66.5 = 133 G", () => {
      const sword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 333 };

      expect(claimOn([sword, sword], [damage, damage])).toEqual({ payout: 133, remainingCap: 3867 });
    });
    it("insurance sum ignores block price and surcharges -- 3 runes, one cursed, damage 200 pays 100 G, remaining cap 1400 G", () => {
      const runes = [{ type: "rune", cursed: true }, { type: "rune" }, { type: "rune" }];

      expect(claimOn(runes, [{ itemType: "rune", amount: 200 }])).toEqual({
        payout: 100,
        remainingCap: 1400,
      });
    });
    it("keeps the caps of two policies separate -- exhausting policy 0 leaves policy 1 at 2000 G before its claim", () => {
      const sword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };

      const results = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          sword,
          sword,
          claimStep(0, [{ itemType: "sword", amount: 3000 }]),
          claimStep(1, [{ itemType: "sword", amount: 200 }]),
        ],
      });

      expect(results.slice(2)).toEqual([
        { payout: 2000, remainingCap: 0 },
        { payout: 100, remainingCap: 1900 },
      ]);
    });
    it("throws an Error for a damage to an item type the policy does not cover", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }])).toThrow(
        "not covered",
      );
    });
    it("throws an Error for more damages of a type than the policy covers items of that type", () => {
      const damage = { itemType: "sword", amount: 200 };

      expect(() => claimOn([{ type: "sword" }], [damage, damage])).toThrow("not covered");
    });
    it("throws an Error for a damage of an unknown item type", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }])).toThrow(
        "not covered",
      );
    });
    it("throws an Error for a claim against a step that created no policy (reading: nothing is covered)", () => {
      const steps = [claimStep(0, [{ itemType: "sword", amount: 200 }])];

      expect(() => processScenario({ customer: { yearsWithMHPCO: 0 }, steps })).toThrow("No policy");
    });
  });
});
