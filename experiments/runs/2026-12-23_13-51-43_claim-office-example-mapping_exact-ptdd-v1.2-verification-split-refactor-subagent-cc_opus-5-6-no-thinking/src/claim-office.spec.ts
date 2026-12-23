import { describe, expect, it } from "vitest";
import { processScenario, type Damage, type Item } from "./claim-office.js";

function quotePremium(items: Item[], yearsWithMHPCO = 0) {
  return processScenario({
    customer: { yearsWithMHPCO },
    steps: [{ op: "quote", items }],
  }).results;
}

function repeat(count: number, item: Item): Item[] {
  return Array.from({ length: count }, () => item);
}

/** Quotes one policy for the items and files one claim per list of damages. */
function claimResults(items: Item[], ...claims: Damage[][]) {
  return processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({
        op: "claim" as const,
        policy: 0,
        incident: { cause: "dragon attack", damages },
      })),
    ],
  }).results.slice(1);
}

// Readings adopted where the specification leaves room:
// - processScenario rejects by throwing an Error (type/message are not specified);
//   the CLI turns that into a non-zero exit status and a stderr description.
// - A damage below the deductible pays 0 G, never a negative amount.
// - Several insured items of one type are matched to damages in listed order.
describe("MHPCO claim office", () => {
  it("quotes an empty item list at the 5 G processing fee", () => {
    expect(
      processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [] }],
      }),
    ).toEqual({ results: [{ premium: 5 }] });
  });
  it("quotes a plain sword for a newcomer -- 115 G (100 base + 10 first insurance + 5 fee)", () => {
    expect(quotePremium([{ type: "sword" }])).toEqual([{ premium: 115 }]);
  });
  it("quotes a plain amulet for a newcomer -- 71 G (60 + 6 + 5)", () => {
    expect(quotePremium([{ type: "amulet" }])).toEqual([{ premium: 71 }]);
  });
  it("quotes a plain staff for a newcomer -- 93 G (80 + 8 + 5)", () => {
    expect(quotePremium([{ type: "staff" }])).toEqual([{ premium: 93 }]);
  });
  it("quotes a plain potion for a newcomer -- 49 G (40 + 4 + 5)", () => {
    expect(quotePremium([{ type: "potion" }])).toEqual([{ premium: 49 }]);
  });
  it("quotes a rune, rounding the premium up -- 33 G (25 + 2.5 + 5 = 32.5)", () => {
    expect(quotePremium([{ type: "rune" }])).toEqual([{ premium: 33 }]);
  });
  it("quotes a moonstone -- 33 G (25 + 2.5 + 5 = 32.5)", () => {
    expect(quotePremium([{ type: "moonstone" }])).toEqual([{ premium: 33 }]);
  });
  it("quotes a building block of 3 runes -- 71 G (60 + 6 + 5)", () => {
    expect(quotePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual([{ premium: 71 }]);
  });
  it("throws an Error when quoting an item of unknown type (broomstick)", () => {
    expect(() => quotePremium([{ type: "broomstick" }])).toThrow(Error);
  });
  it("adds the 50 % surcharge to a cursed sword -- newcomer pays 165 G", () => {
    expect(quotePremium([{ type: "sword", cursed: true }])).toEqual([{ premium: 165 }]);
  });
  it("adds the 30 % surcharge to a sword of exactly enchantment 5 -- 145 G (100 + 30 + 10 + 5)", () => {
    expect(quotePremium([{ type: "sword", enchantment: 5 }])).toEqual([{ premium: 145 }]);
  });
  it("grants the 20 % loyalty discount at exactly 2 years -- sword 95 G (100 + 10 - 20 + 5)", () => {
    expect(quotePremium([{ type: "sword" }], 2)).toEqual([{ premium: 95 }]);
  });
  it("grants the 15 % follow-up discount on the second quote -- sword 115 G, then 100 G", () => {
    const quote = { op: "quote" as const, items: [{ type: "sword" }] };
    expect(
      processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [quote, quote] }).results,
    ).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("reimburses a regular sword's 500 G damage minus the deductible -- payout 400 G, remaining cap 1600 G", () => {
    expect(
      claimResults(
        [{ type: "sword", material: "steel", enchantment: 3 }],
        [{ itemType: "sword", amount: 500 }],
      ),
    ).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("caps an amulet policy at twice its insurance value -- 200 G damage pays 100 G, remaining cap 1100 G", () => {
    expect(claimResults([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 1100 },
    ]);
  });
  it("pays 0 G for a damage below the deductible -- 60 G damage, remaining cap 2000 G", () => {
    expect(claimResults([{ type: "sword" }], [{ itemType: "sword", amount: 60 }])).toEqual([
      { payout: 0, remainingCap: 2000 },
    ]);
  });
  it("reimburses 50 % for a steel sword of enchantment 9 -- 1000 G damage pays 400 G", () => {
    expect(
      claimResults(
        [{ type: "sword", material: "steel", enchantment: 9 }],
        [{ itemType: "sword", amount: 1000 }],
      ),
    ).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("rounds a payout of 350.5 G down to 350 G -- enchantment 9 sword, 901 G damage", () => {
    expect(
      claimResults([{ type: "sword", enchantment: 9 }], [{ itemType: "sword", amount: 901 }]),
    ).toEqual([{ payout: 350, remainingCap: 1650 }]);
  });
  it("applies the deductible once per damaged item -- sword 500 G + amulet 300 G pays 600 G", () => {
    expect(
      claimResults(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("reduces successive 1500 G claims to the remaining cap -- 1400 G/600 G, then 600 G/0 G", () => {
    const claim = [{ itemType: "sword", amount: 1500 }];
    expect(claimResults([{ type: "sword" }], claim, claim)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("throws an Error when a damaged item is not part of the policy (amulet damaged, only sword insured)", () => {
    expect(() =>
      claimResults([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }]),
    ).toThrow(Error);
  });
  it("throws an Error when damages contain more swords than are insured", () => {
    const damage = { itemType: "sword", amount: 500 };
    expect(() => claimResults([{ type: "sword" }], [damage, damage])).toThrow(Error);
  });
  it("throws an Error for a damage amount of -200", () => {
    expect(() =>
      claimResults([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]),
    ).toThrow(Error);
  });
  it("throws an Error when a claim refers to a step that created no policy", () => {
    expect(() =>
      processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "claim", policy: 0, incident: { cause: "fire", damages: [] } }],
      }),
    ).toThrow(Error);
  });

  describe("validation", () => {
    it("matches damages to insured items of one type in order -- enchantment 9 and plain sword, 1000 G each, pay 400 + 900 = 1300 G", () => {
      const damage = { itemType: "sword", amount: 1000 };
      expect(
        claimResults([{ type: "sword", enchantment: 9 }, { type: "sword" }], [damage, damage]),
      ).toEqual([{ payout: 1300, remainingCap: 2700 }]);
    });
    it("quotes 2 runes without a block -- 60 G (50 + 5 + 5)", () => {
      expect(quotePremium(repeat(2, { type: "rune" }))).toEqual([{ premium: 60 }]);
    });
    it("quotes 4 runes without a block -- 115 G (100 + 10 + 5)", () => {
      expect(quotePremium(repeat(4, { type: "rune" }))).toEqual([{ premium: 115 }]);
    });
    it("quotes 7 runes without a block, rounding 197.5 G up -- 198 G (175 + 17.5 + 5)", () => {
      expect(quotePremium(repeat(7, { type: "rune" }))).toEqual([{ premium: 198 }]);
    });
    it("does not form a block from different types: 2 runes + 1 moonstone -- 88 G (75 + 7.5 + 5 = 87.5)", () => {
      expect(
        quotePremium([...repeat(2, { type: "rune" }), { type: "moonstone" }]),
      ).toEqual([{ premium: 88 }]);
    });
    it("forms two separate blocks from 3 runes + 3 moonstones -- 137 G (120 + 12 + 5)", () => {
      expect(
        quotePremium([...repeat(3, { type: "rune" }), ...repeat(3, { type: "moonstone" })]),
      ).toEqual([{ premium: 137 }]);
    });
    it("surcharges only the cursed item: cursed sword + plain amulet -- 231 G (210 + 16 + 5)", () => {
      expect(quotePremium([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual([
        { premium: 231 },
      ]);
    });
    it("adds no enchantment surcharge at enchantment 4 -- 115 G", () => {
      expect(quotePremium([{ type: "sword", enchantment: 4 }])).toEqual([{ premium: 115 }]);
    });
    it("adds only the curse surcharge to a cursed sword of enchantment 4 -- 165 G", () => {
      expect(quotePremium([{ type: "sword", enchantment: 4, cursed: true }])).toEqual([
        { premium: 165 },
      ]);
    });
    it("adds both surcharges to a cursed sword of enchantment 5 -- 195 G (100 + 50 + 30 + 10 + 5)", () => {
      expect(quotePremium([{ type: "sword", enchantment: 5, cursed: true }])).toEqual([
        { premium: 195 },
      ]);
    });
    it("grants no loyalty discount at 1 year -- sword 115 G", () => {
      expect(quotePremium([{ type: "sword" }], 1)).toEqual([{ premium: 115 }]);
    });
    it("quotes a long-standing customer's second contract for a cursed sword of enchantment 7 -- 160 G", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [] },
          {
            op: "quote",
            items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }],
          },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("caps a staff policy at 1600 G -- 200 G damage leaves 1500 G", () => {
      expect(claimResults([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 1500 },
      ]);
    });
    it("caps a potion policy at 800 G -- 200 G damage leaves 700 G", () => {
      expect(claimResults([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 700 },
      ]);
    });
    it("pays 100 G for a rune's 200 G damage -- remaining cap 400 G", () => {
      expect(claimResults([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 400 },
      ]);
    });
    it("caps a moonstone policy at 500 G -- 200 G damage leaves 400 G", () => {
      expect(
        claimResults([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }]),
      ).toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it("halves at exactly enchantment 8 even for dragon material -- 1000 G damage pays 400 G", () => {
      expect(
        claimResults(
          [{ type: "sword", material: "dragon", enchantment: 8 }],
          [{ itemType: "sword", amount: 1000 }],
        ),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("halves at enchantment 9 even for dragon material -- 1000 G damage pays 400 G", () => {
      expect(
        claimResults(
          [{ type: "sword", material: "dragon", enchantment: 9 }],
          [{ itemType: "sword", amount: 1000 }],
        ),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("reimburses dragon material of enchantment 5 fully -- 800 G damage pays 700 G", () => {
      expect(
        claimResults(
          [{ type: "sword", material: "dragon", enchantment: 5 }],
          [{ itemType: "sword", amount: 800 }],
        ),
      ).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("reimburses a steel sword of enchantment 7 fully -- 800 G damage pays 700 G", () => {
      expect(
        claimResults(
          [{ type: "sword", material: "steel", enchantment: 7 }],
          [{ itemType: "sword", amount: 800 }],
        ),
      ).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("insures two swords for 2000 G, each damage with its own deductible -- 2 x 500 G pays 800 G of cap 4000 G", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResults(repeat(2, { type: "sword" }), [damage, damage])).toEqual([
        { payout: 800, remainingCap: 3200 },
      ]);
    });
    it("caps a sword and amulet policy at 3200 G", () => {
      expect(
        claimResults(
          [{ type: "sword" }, { type: "amulet" }],
          [
            { itemType: "sword", amount: 5000 },
            { itemType: "amulet", amount: 5000 },
          ],
        ),
      ).toEqual([{ payout: 3200, remainingCap: 0 }]);
    });
    it("does not raise the cap by premium modifiers -- cursed sword cap 2000 G", () => {
      expect(
        claimResults([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 5000 }]),
      ).toEqual([{ payout: 2000, remainingCap: 0 }]);
    });
    it("does not lower the insurance sum by a block -- sword + 3 runes cap 3500 G", () => {
      expect(
        claimResults(
          [{ type: "sword" }, ...repeat(3, { type: "rune" })],
          [{ itemType: "sword", amount: 5000 }],
        ),
      ).toEqual([{ payout: 3500, remainingCap: 0 }]);
    });
    it("keeps the caps of two policies separate", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const claim = (policy: number) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] },
      });
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [quote, claim(0), quote, claim(2)],
      });
      expect([results[1], results[3]]).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });
    it("throws an Error for a damaged item of unknown type", () => {
      expect(() =>
        claimResults([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }]),
      ).toThrow(Error);
    });
  });
});
