import { describe, expect, it } from "vitest";
import { runScenario } from "./claim-office";
import type { Damage, Item, Step } from "./scenario";

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] });
}

function claim(items: Item[], damages: Damage[]) {
  const steps: Step[] = [
    { op: "quote", items },
    { op: "claim", policy: 0, incident: { cause: "fire", damages } },
  ];
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps })[1];
}

function premiumsOf(steps: Step[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps }).flatMap((result) =>
    "premium" in result ? [result.premium] : [],
  );
}

function itemsOf(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

describe("Claim Office", () => {
  it("quotes an empty item list at the processing fee only -- premium 5", () => {
    expect(quote([])).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword with the first-insurance surcharge -- 100 + 10 + 5 = 115", () => {
    expect(quote([{ type: "sword" }])).toEqual([{ premium: 115 }]);
  });
  it("sums the base premiums of all four main item types -- 280 + 28 + 5 = 313", () => {
    const items = [{ type: "sword" }, { type: "amulet" }, { type: "staff" }, { type: "potion" }];

    expect(quote(items)).toEqual([{ premium: 313 }]);
  });
  it("charges components 25 G each -- 2 runes + 2 moonstones: 100 + 10 + 5 = 115", () => {
    const items = [{ type: "rune" }, { type: "rune" }, { type: "moonstone" }, { type: "moonstone" }];

    expect(quote(items)).toEqual([{ premium: 115 }]);
  });
  it("rounds the final premium up -- 1 rune: 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(quote([{ type: "rune" }])).toEqual([{ premium: 33 }]);
  });
  it("prices exactly three runes as a building block -- 60 + 6 + 5 = 71", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual([{ premium: 71 }]);
  });
  it("prices exactly three moonstones as a building block -- 60 + 6 + 5 = 71", () => {
    expect(quote([{ type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" }])).toEqual([{ premium: 71 }]);
  });
  it("adds a 50 % risk surcharge for a cursed item -- sword: 100 + 50 + 10 + 5 = 165", () => {
    expect(quote([{ type: "sword", cursed: true }])).toEqual([{ premium: 165 }]);
  });
  it("adds a 30 % risk surcharge from enchantment level 5 -- sword: 100 + 30 + 10 + 5 = 145", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toEqual([{ premium: 145 }]);
  });
  it("grants the 20 % loyalty discount from 2 years with MHPCO -- sword: 100 + 10 - 20 + 5 = 95", () => {
    expect(quote([{ type: "sword" }], 2)).toEqual([{ premium: 95 }]);
  });
  it("grants the 15 % follow-up discount on the second quote -- sword: 100 + 10 - 15 + 5 = 100", () => {
    const swordQuote: Step = { op: "quote", items: [{ type: "sword" }] };

    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [swordQuote, swordQuote] })).toEqual([
      { premium: 115 },
      { premium: 100 },
    ]);
  });
  it("reimburses a damage minus the 100 G deductible -- sword, damage 500: payout 400, remaining cap 1600", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("caps a policy at twice the insurance values of all its items -- all six types: 6600 - 400 = 6200", () => {
    const items = ["sword", "amulet", "staff", "potion", "rune", "moonstone"].map((type) => ({ type }));

    expect(claim(items, [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 6200 });
  });
  it("sums the reimbursements, with a deductible per damage -- sword 500 + amulet 300: payout 600, remaining cap 2600", () => {
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ];

    expect(claim([{ type: "sword" }, { type: "amulet" }], damages)).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("reimburses nothing for a damage below the deductible (reading: never negative) -- damage 50: payout 0, remaining cap 2000", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("reimburses 50 % from enchantment level 8, before the deductible -- damage 500: payout 150, remaining cap 1850", () => {
    expect(claim([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 150,
      remainingCap: 1850,
    });
  });
  it("rounds the final payout down -- enchantment 8, damage 501: 150.5 -> 150, remaining cap 1850", () => {
    expect(claim([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 501 }])).toEqual({
      payout: 150,
      remainingCap: 1850,
    });
  });
  it("limits a payout to the policy cap -- sword, damage 2500: payout 2000, remaining cap 0", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 2500 }])).toEqual({ payout: 2000, remainingCap: 0 });
  });
  it("lets later claims draw only on the remaining cap -- payouts 1500 then 500, remaining caps 500 then 0", () => {
    const claimFor = (amount: number): Step => ({
      op: "claim",
      policy: 0,
      incident: { cause: "fire", damages: [{ itemType: "sword", amount }] },
    });
    const steps: Step[] = [{ op: "quote", items: [{ type: "sword" }] }, claimFor(1600), claimFor(1000)];

    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).slice(1)).toEqual([
      { payout: 1500, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
    ]);
  });
  it("matches the nth damage of a type to the nth insured item of that type (reading) -- plain sword and enchanted sword, 500 each: payout 550, remaining cap 3450", () => {
    const items = [{ type: "sword" }, { type: "sword", enchantment: 8 }];
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "sword", amount: 500 },
    ];

    expect(claim(items, damages)).toEqual({ payout: 550, remainingCap: 3450 });
  });
  it("rejects a quote with an unknown item type (reading: throws an error naming the type)", () => {
    expect(() => quote([{ type: "sword" }, { type: "broomstick" }])).toThrow(/broomstick/);
  });
  it("rejects a claim for an item type the policy does not cover (reading: throws an error naming the type)", () => {
    expect(() => claim([{ type: "sword" }], [{ itemType: "amulet", amount: 500 }])).toThrow(/amulet/);
  });
  it("rejects a claim with a negative damage amount (reading: throws an error naming the amount)", () => {
    expect(() => claim([{ type: "sword" }], [{ itemType: "sword", amount: -1 }])).toThrow(/-1/);
  });

  describe("validation", () => {
    it("quotes an amulet -- 60 + 6 + 5 = 71", () => {
      expect(quote([{ type: "amulet" }])).toEqual([{ premium: 71 }]);
    });
    it("quotes a staff -- 80 + 8 + 5 = 93", () => {
      expect(quote([{ type: "staff" }])).toEqual([{ premium: 93 }]);
    });
    it("quotes a potion -- 40 + 4 + 5 = 49", () => {
      expect(quote([{ type: "potion" }])).toEqual([{ premium: 49 }]);
    });
    it("quotes a single moonstone -- 32.5 -> 33", () => {
      expect(quote([{ type: "moonstone" }])).toEqual([{ premium: 33 }]);
    });
    it("charges four runes individually -- 100 + 10 + 5 = 115", () => {
      expect(quote(itemsOf("rune", 4))).toEqual([{ premium: 115 }]);
    });
    it("charges six runes individually -- 150 + 15 + 5 = 170", () => {
      expect(quote(itemsOf("rune", 6))).toEqual([{ premium: 170 }]);
    });
    it("never mixes component types into a block -- 2 runes + 1 moonstone: 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(quote([...itemsOf("rune", 2), ...itemsOf("moonstone", 1)])).toEqual([{ premium: 88 }]);
    });
    it("prices one rune block and one moonstone block in one quote -- 120 + 12 + 5 = 137", () => {
      expect(quote([...itemsOf("rune", 3), ...itemsOf("moonstone", 3)])).toEqual([{ premium: 137 }]);
    });
    it("bases a cursed component's surcharge on its individual premium inside a block (reading) -- 60 + 12.5 + 6 + 5 = 83.5 -> 84", () => {
      expect(quote([...itemsOf("rune", 2), { type: "rune", cursed: true }])).toEqual([{ premium: 84 }]);
    });
    it("adds no surcharge when explicitly not cursed -- sword 115", () => {
      expect(quote([{ type: "sword", cursed: false }])).toEqual([{ premium: 115 }]);
    });
    it("adds no enchantment surcharge at level 4 -- sword 115", () => {
      expect(quote([{ type: "sword", enchantment: 4 }])).toEqual([{ premium: 115 }]);
    });
    it("adds both item surcharges when both conditions hold -- sword 195", () => {
      expect(quote([{ type: "sword", cursed: true, enchantment: 5 }])).toEqual([{ premium: 195 }]);
    });
    it("applies item surcharges to the affected item only -- cursed sword + amulet: 160 + 50 + 16 + 5 = 231", () => {
      expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual([{ premium: 231 }]);
    });
    it("grants no loyalty discount at 1 year -- sword 115", () => {
      expect(quote([{ type: "sword" }], 1)).toEqual([{ premium: 115 }]);
    });
    it("combines all modifiers without compounding -- second quote, 5 years, cursed enchanted sword: 100 + 80 + 10 - 20 - 15 + 5 = 160", () => {
      const steps: Step[] = [
        { op: "quote", items: [] },
        { op: "quote", items: [{ type: "sword", cursed: true, enchantment: 5 }] },
      ];

      expect(premiumsOf(steps, 5)).toEqual([5, 160]);
    });
    it("charges only the fee for an empty follow-up quote by a loyal customer -- premium 5", () => {
      const emptyQuote: Step = { op: "quote", items: [] };

      expect(premiumsOf([emptyQuote, emptyQuote], 5)).toEqual([5, 5]);
    });
    it("grants the follow-up discount on the third quote too, claims not counting as quotes", () => {
      const swordQuote: Step = { op: "quote", items: [{ type: "sword" }] };
      const swordClaim: Step = {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] },
      };

      expect(premiumsOf([swordQuote, swordClaim, swordQuote, swordQuote])).toEqual([115, 100, 100]);
    });
    it("caps an amulet policy at 1200", () => {
      expect(claim([{ type: "amulet" }], [{ itemType: "amulet", amount: 9999 }])).toEqual({ payout: 1200, remainingCap: 0 });
    });
    it("caps a staff policy at 1600", () => {
      expect(claim([{ type: "staff" }], [{ itemType: "staff", amount: 9999 }])).toEqual({ payout: 1600, remainingCap: 0 });
    });
    it("caps a potion policy at 800", () => {
      expect(claim([{ type: "potion" }], [{ itemType: "potion", amount: 9999 }])).toEqual({ payout: 800, remainingCap: 0 });
    });
    it("caps a rune policy at 500", () => {
      expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 9999 }])).toEqual({ payout: 500, remainingCap: 0 });
    });
    it("caps a moonstone policy at 500", () => {
      expect(claim([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 9999 }])).toEqual({
        payout: 500,
        remainingCap: 0,
      });
    });
    it("counts block components and same-type items at full insurance value -- 3 runes + 2 swords: cap 5500", () => {
      expect(claim([...itemsOf("rune", 3), ...itemsOf("sword", 2)], [])).toEqual({ payout: 0, remainingCap: 5500 });
    });
    it("ignores surcharges in the insurance sum -- cursed enchanted sword: cap 2000", () => {
      expect(claim([{ type: "sword", cursed: true, enchantment: 9 }], [])).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("reimburses fully at enchantment level 7 -- damage 500: payout 400", () => {
      expect(claim([{ type: "sword", enchantment: 7 }], [{ itemType: "sword", amount: 500 }])).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });
    it("reimburses dragon material fully -- damage 500: payout 400", () => {
      expect(claim([{ type: "sword", material: "dragon" }], [{ itemType: "sword", amount: 500 }])).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });
    it("lets the 50 % clause take precedence over dragon material -- damage 500: payout 150", () => {
      const items = [{ type: "sword", material: "dragon", enchantment: 8 }];

      expect(claim(items, [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 150, remainingCap: 1850 });
    });
    it("reimburses component damage fully -- rune, damage 200: payout 100", () => {
      expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("subtracts the deductible for each of two damages of the same type -- 2 swords, 500 each: payout 800", () => {
      const damages = [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 500 },
      ];

      expect(claim(itemsOf("sword", 2), damages)).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("rounds only the sum of reimbursements -- two enchanted swords, 501 each: 301, not 300", () => {
      const enchantedSword = { type: "sword", enchantment: 8 };
      const damages = [
        { itemType: "sword", amount: 501 },
        { itemType: "sword", amount: 501 },
      ];

      expect(claim([enchantedSword, enchantedSword], damages)).toEqual({ payout: 301, remainingCap: 3699 });
    });
    it("keeps the caps of separate policies independent", () => {
      const steps: Step[] = [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 9999 }] } },
        { op: "claim", policy: 1, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ];

      expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).slice(2)).toEqual([
        { payout: 2000, remainingCap: 0 },
        { payout: 100, remainingCap: 1100 },
      ]);
    });
    it("pays nothing once the cap is exhausted", () => {
      const totalLoss: Step = {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 9999 }] },
      };
      const steps: Step[] = [{ op: "quote", items: [{ type: "sword" }] }, totalLoss, totalLoss];

      expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps })[2]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it("rejects a claim with an unknown item type", () => {
      expect(() => claim([{ type: "sword" }], [{ itemType: "broomstick", amount: 500 }])).toThrow(/broomstick/);
    });
    it("rejects more damages of a type than the policy covers", () => {
      const damages = [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 500 },
      ];

      expect(() => claim([{ type: "sword" }, { type: "amulet" }], damages)).toThrow(/sword/);
    });
    it("rejects an unknown type named like an object built-in -- 'constructor'", () => {
      expect(() => quote([{ type: "constructor" }])).toThrow(/constructor/);
    });
  });
});
