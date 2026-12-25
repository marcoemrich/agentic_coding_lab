import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { type ClaimResult, type Damage, type Item, processScenario, type QuoteResult } from "./claim-office.js";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const several = (count: number, item: Item): Item[] => Array.from({ length: count }, () => item);

function premiumFor(items: Item[], yearsWithMHPCO = 0): number {
  const { results } = processScenario({ customer: { yearsWithMHPCO }, steps: [quote(...items)] });
  return (results[0] as QuoteResult).premium;
}

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages },
});

function claimAgainst(items: Item[], ...damages: Damage[]): ClaimResult {
  const { results } = processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [quote(...items), claim(0, ...damages)],
  });
  return results[1] as ClaimResult;
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

describe("Claim Office", () => {
  // Quote premiums below are final premiums: base + modifiers + 10 % first insurance + 5 G fee.
  it("quotes an empty item list -- premium 5 (processing fee only)", () => {
    expect(premiumFor([])).toBe(5);
  });
  it("quotes a plain sword for a newcomer -- premium 115 (100 + 10 first insurance + 5 fee)", () => {
    expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3 }])).toBe(115);
  });
  it("quotes the other main items by price list -- amulet 71, staff 93, potion 49", () => {
    const premiums = ["amulet", "staff", "potion"].map((type) => premiumFor([{ type }]));
    expect(premiums).toEqual([71, 93, 49]);
  });
  it("quotes single components at 25 G base, rounded up -- rune 33, moonstone 33 (32.5)", () => {
    const premiums = ["rune", "moonstone"].map((type) => premiumFor([{ type }]));
    expect(premiums).toEqual([33, 33]);
  });
  it("sums the base premiums of several items -- sword + amulet 181 (160 + 16 + 5)", () => {
    expect(premiumFor([{ type: "sword" }, { type: "amulet" }])).toBe(181);
  });
  it("prices 3 runes as a building block -- premium 71 (60 + 6 + 5)", () => {
    expect(premiumFor(several(3, { type: "rune" }))).toBe(71);
  });
  it("prices 3 runes + 3 moonstones as two separate blocks -- premium 137 (120 + 12 + 5)", () => {
    const items = [...several(3, { type: "rune" }), ...several(3, { type: "moonstone" })];
    expect(premiumFor(items)).toBe(137);
  });
  it("adds 50 % risk surcharge for a cursed sword (newcomer integration example) -- premium 165", () => {
    expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("adds 30 % risk surcharge at exactly enchantment 5 -- premium 145", () => {
    expect(premiumFor([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("grants 20 % loyalty discount at exactly 2 years -- sword premium 95", () => {
    expect(premiumFor([{ type: "sword" }], 2)).toBe(95);
  });
  it("grants 15 % follow-up discount on the second quote -- sword premium 100", () => {
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), quote({ type: "sword" })],
    });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("rejects a quote with an unknown item type -- throws an error naming broomstick", () => {
    expect(() => premiumFor([{ type: "broomstick" }])).toThrow(/broomstick/);
  });
  it("pays standard damage minus deductible -- steel sword damage 500: payout 400, remainingCap 1600", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimAgainst([steelSword], { itemType: "sword", amount: 500 })).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });
  it("caps at twice the listed insurance value -- untouched caps amulet 1200, staff 1600, potion 800, rune 500, moonstone 500", () => {
    const caps = ["amulet", "staff", "potion", "rune", "moonstone"].map(
      (type) => claimAgainst([{ type }], { itemType: type, amount: 100 }).remainingCap,
    );
    expect(caps).toEqual([1200, 1600, 800, 500, 500]);
  });
  it("sums insurance values of all items for the cap -- sword + amulet: cap 3200, 2800 left after payout 400", () => {
    const result = claimAgainst([{ type: "sword" }, { type: "amulet" }], { itemType: "sword", amount: 500 });
    expect(result).toEqual({ payout: 400, remainingCap: 2800 });
  });
  it("applies the deductible once per damaged item -- sword 500 + amulet 300: payout 600", () => {
    const result = claimAgainst(
      [{ type: "sword" }, { type: "amulet" }],
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    );
    expect(result).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("reimburses 50 % at high enchantment -- steel sword enchantment 9, damage 1000: payout 400", () => {
    const steelSword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claimAgainst([steelSword], { itemType: "sword", amount: 1000 }).payout).toBe(400);
  });
  it("rounds the payout down -- 350.5 becomes 350", () => {
    const result = claimAgainst([{ type: "sword", enchantment: 9 }], { itemType: "sword", amount: 901 });
    expect(result).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("pays nothing for damage below the deductible (reading: payout is never negative) -- damage 50: payout 0", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    const smallDamage = { itemType: "amulet", amount: 50 };
    expect(claimAgainst(items, smallDamage).payout).toBe(0);
    expect(claimAgainst(items, { itemType: "sword", amount: 500 }, smallDamage).payout).toBe(400);
  });
  it("reduces a later payout to the remaining cap -- two claims of 1500: 1400/600 then 600/0", () => {
    const damage = { itemType: "sword", amount: 1500 };
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), claim(0, damage), claim(0, damage)],
    });
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("claims against the policy created at the given step index -- policy 2 is the amulet, not the sword", () => {
    const swordDamage = { itemType: "sword", amount: 500 };
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        quote({ type: "sword" }),
        claim(0, swordDamage),
        quote({ type: "amulet" }),
        claim(2, { itemType: "amulet", amount: 300 }),
        claim(0, swordDamage),
      ],
    });
    expect([results[1], results[3], results[4]]).toEqual([
      { payout: 400, remainingCap: 1600 },
      { payout: 200, remainingCap: 1000 },
      { payout: 400, remainingCap: 1200 },
    ]);
  });
  it("assigns same-type damages to the insured items in listed order (reading) -- swords enchantment 3 and 9, 1000 each: payout 1300", () => {
    const swords = [
      { type: "sword", enchantment: 3 },
      { type: "sword", enchantment: 9 },
    ];
    const damage = { itemType: "sword", amount: 1000 };
    expect(claimAgainst(swords, damage, damage).payout).toBe(1300);
  });
  it("rejects damage to an item not in the policy -- throws an error naming amulet", () => {
    const claimForUninsuredAmulet = () =>
      claimAgainst([{ type: "sword" }], { itemType: "amulet", amount: 300 });
    expect(claimForUninsuredAmulet).toThrow(/amulet/);
  });
  it("rejects a negative damage amount -- throws an error naming -200", () => {
    const negativeClaim = () => claimAgainst([{ type: "sword" }], { itemType: "sword", amount: -200 });
    expect(negativeClaim).toThrow(/-200/);
  });
  it("CLI reads the schema example from stdin and writes results JSON -- premium 59, payout 100, remainingCap 1100", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
        claim(0, { itemType: "amulet", amount: 200 }),
      ],
    });
    expect(status).toBe(0);
    expect(stdout.trim()).toBe('{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}');
  });
  it("CLI reports a rejection -- non-zero status, one-line description on stderr (reading: no stack trace), empty stdout", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), quote({ type: "broomstick" })],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("Unknown item type: broomstick\n");
  });

  describe("validation", () => {
    it("quotes 2 runes without a block -- premium 60 (50 + 5 + 5)", () => {
      expect(premiumFor(several(2, { type: "rune" }))).toBe(60);
    });
    it("quotes 4 runes without a block -- premium 115 (100 + 10 + 5)", () => {
      expect(premiumFor(several(4, { type: "rune" }))).toBe(115);
    });
    it("quotes 7 runes without a block, rounding 197.5 up -- premium 198", () => {
      expect(premiumFor(several(7, { type: "rune" }))).toBe(198);
    });
    it("does not mix types into a block: 2 runes + 1 moonstone -- premium 88 (75 + 7.5 + 5)", () => {
      expect(premiumFor([...several(2, { type: "rune" }), { type: "moonstone" }])).toBe(88);
    });
    it("limits the cursed surcharge to the cursed item: cursed sword + plain amulet -- premium 231 (210 + 16 + 5)", () => {
      expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });
    it("adds no surcharge at enchantment 4 -- plain 115, cursed 165", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4 }])).toBe(115);
      expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("adds both surcharges for a cursed sword at enchantment 5 -- premium 195", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("grants no loyalty discount at 1 year -- premium 115", () => {
      expect(premiumFor([{ type: "sword" }], 1)).toBe(115);
    });
    it("quotes the long-standing customer's second contract, cursed enchantment 7 -- premium 160", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          quote({ type: "amulet" }),
          quote({ type: "sword", material: "steel", enchantment: 7, cursed: true }),
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on every later contract -- third quote also 100", () => {
      const swordQuote = quote({ type: "sword" });
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [swordQuote, swordQuote, swordQuote],
      });
      expect(results[2]).toEqual({ premium: 100 });
    });
    it("pays rune damage 200 without special clauses -- payout 100", () => {
      expect(claimAgainst([{ type: "rune" }], { itemType: "rune", amount: 200 }).payout).toBe(100);
    });
    it("halves dragon-material damage at exactly enchantment 8 -- damage 1000: payout 400", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimAgainst([dragonSword], { itemType: "sword", amount: 1000 }).payout).toBe(400);
    });
    it("halves dragon-material damage at enchantment 9 -- damage 1000: payout 400", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimAgainst([dragonSword], { itemType: "sword", amount: 1000 }).payout).toBe(400);
    });
    it("fully reimburses dragon material at enchantment 5 -- damage 800: payout 700", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimAgainst([dragonSword], { itemType: "sword", amount: 800 }).payout).toBe(700);
    });
    it("fully reimburses steel at enchantment 7 -- damage 1000: payout 900", () => {
      const steelSword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimAgainst([steelSword], { itemType: "sword", amount: 1000 }).payout).toBe(900);
    });
    it("covers two swords with separate deductibles -- cap 4000, 500 each: payout 800, remainingCap 3200", () => {
      const damage = { itemType: "sword", amount: 500 };
      const result = claimAgainst(several(2, { type: "sword" }), damage, damage);
      expect(result).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("ignores premium modifiers for the cap -- cursed sword cap 2000", () => {
      const result = claimAgainst([{ type: "sword", cursed: true }], { itemType: "sword", amount: 100 });
      expect(result).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("ignores the block discount for the cap -- sword + 3 runes cap 3500", () => {
      const items = [{ type: "sword" }, ...several(3, { type: "rune" })];
      const result = claimAgainst(items, { itemType: "sword", amount: 100 });
      expect(result).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it("rejects more damages of a type than insured -- throws for two sword damages on one sword", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(() => claimAgainst([{ type: "sword" }], damage, damage)).toThrow(/sword/);
    });
    it("rejects damage to an item of unknown type -- throws an error naming broomstick", () => {
      const unknownDamage = { itemType: "broomstick", amount: 500 };
      expect(() => claimAgainst([{ type: "sword" }], unknownDamage)).toThrow(/broomstick/);
    });
    it("rejects a claim whose policy index is not a quote step (reading) -- throws", () => {
      const damage = { itemType: "sword", amount: 500 };
      const claimOnClaimStep = () =>
        processScenario({
          customer: { yearsWithMHPCO: 0 },
          steps: [quote({ type: "sword" }), claim(0, damage), claim(1, damage)],
        });
      expect(claimOnClaimStep).toThrow(/step 1/);
    });
    it("CLI rejects uninsured, surplus and negative damages -- non-zero status, stderr text, empty stdout", () => {
      const swordDamage = { itemType: "sword", amount: 500 };
      const rejectedDamages = [
        [{ itemType: "amulet", amount: 300 }],
        [swordDamage, swordDamage],
        [{ itemType: "sword", amount: -200 }],
      ];
      for (const damages of rejectedDamages) {
        const { status, stdout, stderr } = runCli({
          customer: { yearsWithMHPCO: 0 },
          steps: [quote({ type: "sword" }), claim(0, ...damages)],
        });
        expect(status).not.toBe(0);
        expect(stdout).toBe("");
        expect(stderr.trim()).not.toBe("");
      }
    });
  });
});
