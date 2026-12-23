import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { Damage } from "./claim.js";
import type { Item } from "./item.js";
import { runScenario, type Scenario } from "./scenario.js";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const times = (count: number, item: Item): Item[] => Array.from({ length: count }, () => item);

const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages },
});

const newcomer = { yearsWithMHPCO: 0 };

const premiumFor = (...items: Item[]) =>
  runScenario({ customer: newcomer, steps: [quote(...items)] }).results;

const claimOn = (items: Item[], ...damages: Damage[]) =>
  runScenario({ customer: newcomer, steps: [quote(...items), claim(0, ...damages)] }).results[1];

const runCli = (scenario: unknown) => {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
};

const expectCliRejection = (steps: Scenario["steps"], description: RegExp) => {
  const { status, stdout, stderr } = runCli({ customer: newcomer, steps });
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).toMatch(description);
  expect(stderr).toMatch(/^.+\n$/);
};

describe("MHPCO claim office", () => {
  it("quotes an empty item list -- premium 5 G (processing fee only)", () => {
    expect(premiumFor()).toEqual([{ premium: 5 }]);
  });
  it("quotes a plain sword -- 100 base + 10 first insurance + 5 fee = 115 G", () => {
    expect(premiumFor({ type: "sword" })).toEqual([{ premium: 115 }]);
  });
  it("quotes a plain amulet -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumFor({ type: "amulet" })).toEqual([{ premium: 71 }]);
  });
  it("quotes a plain staff -- 80 + 8 + 5 = 93 G", () => {
    expect(premiumFor({ type: "staff" })).toEqual([{ premium: 93 }]);
  });
  it("quotes a plain potion -- 40 + 4 + 5 = 49 G", () => {
    expect(premiumFor({ type: "potion" })).toEqual([{ premium: 49 }]);
  });
  it("quotes 2 runes -- 50 base + 5 + 5 = 60 G", () => {
    expect(premiumFor(...times(2, { type: "rune" }))).toEqual([{ premium: 60 }]);
  });
  it("quotes 2 moonstones -- 50 base + 5 + 5 = 60 G", () => {
    expect(premiumFor(...times(2, { type: "moonstone" }))).toEqual([{ premium: 60 }]);
  });
  it("rounds premiums up: 7 runes -- 175 base, 197.5 becomes 198 G", () => {
    expect(premiumFor(...times(7, { type: "rune" }))).toEqual([{ premium: 198 }]);
  });
  it("quotes a building block of 3 runes -- 60 base + 6 + 5 = 71 G", () => {
    expect(premiumFor(...times(3, { type: "rune" }))).toEqual([{ premium: 71 }]);
  });
  it("quotes 3 runes + 3 moonstones as two blocks -- 120 base + 12 + 5 = 137 G", () => {
    expect(
      premiumFor(...times(3, { type: "rune" }), ...times(3, { type: "moonstone" })),
    ).toEqual([{ premium: 137 }]);
  });
  it("throws an Error naming the unknown item type when quoting a broomstick", () => {
    expect(() => premiumFor({ type: "broomstick" })).toThrow(/broomstick/);
  });
  it("adds 50 % for a cursed item: newcomer's cursed sword, enchantment 3 -- 165 G", () => {
    const item = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    expect(premiumFor(item)).toEqual([{ premium: 165 }]);
  });
  it("adds 30 % from enchantment 5: plain sword -- 100 + 30 + 10 + 5 = 145 G", () => {
    expect(premiumFor({ type: "sword", enchantment: 5 })).toEqual([{ premium: 145 }]);
  });
  it("discounts 20 % from exactly 2 years: sword -- 100 - 20 + 10 + 5 = 95 G", () => {
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [quote({ type: "sword" })],
    });
    expect(results).toEqual([{ premium: 95 }]);
  });
  it("discounts 15 % on the second quote: sword -- 100 + 10 - 15 + 5 = 100 G", () => {
    const { results } = runScenario({
      customer: newcomer,
      steps: [quote({ type: "sword" }), quote({ type: "sword" })],
    });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("pays standard damage minus deductible: sword 500 -- payout 400, remaining cap 1600", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimOn([sword], damage("sword", 500))).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("insures a rune at 250 G: damage 200 -- payout 100, remaining cap 400", () => {
    expect(claimOn([{ type: "rune" }], damage("rune", 200))).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("insures an amulet at 600 G: damage 200 -- payout 100, remaining cap 1100", () => {
    expect(claimOn([{ type: "amulet" }], damage("amulet", 200))).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });
  it("insures a staff at 800 G: damage 200 -- payout 100, remaining cap 1500", () => {
    expect(claimOn([{ type: "staff" }], damage("staff", 200))).toEqual({
      payout: 100,
      remainingCap: 1500,
    });
  });
  it("insures a potion at 400 G: damage 200 -- payout 100, remaining cap 700", () => {
    expect(claimOn([{ type: "potion" }], damage("potion", 200))).toEqual({
      payout: 100,
      remainingCap: 700,
    });
  });
  it("insures a moonstone at 250 G: damage 200 -- payout 100, remaining cap 400", () => {
    expect(claimOn([{ type: "moonstone" }], damage("moonstone", 200))).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("sums insurance values: sword + amulet -- cap 3200, after payout 400 remaining 2800", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    expect(claimOn(items, damage("sword", 500))).toEqual({ payout: 400, remainingCap: 2800 });
  });
  it("applies the deductible per damaged item: sword 500 + amulet 300 -- payout 600", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    expect(claimOn(items, damage("sword", 500), damage("amulet", 300))).toEqual({
      payout: 600,
      remainingCap: 2600,
    });
  });
  it("never pays a negative amount: damage 50 below the deductible -- payout 0 (chosen reading)", () => {
    expect(claimOn([{ type: "sword" }], damage("sword", 50))).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });
  it("keeps the cap across claims: sword 1500 twice -- 1400/600, then 600/0", () => {
    const hit = claim(0, damage("sword", 1500));
    const { results } = runScenario({
      customer: newcomer,
      steps: [quote({ type: "sword" }), hit, hit],
    });
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("throws an Error naming the item when the damaged item is not insured: amulet on a sword policy", () => {
    expect(() => claimOn([{ type: "sword" }], damage("amulet", 200))).toThrow(/amulet/);
  });
  it("throws an Error when there are more damages of a type than insured items: 2 swords on 1", () => {
    const hits = [damage("sword", 500), damage("sword", 500)];
    expect(() => claimOn([{ type: "sword" }], ...hits)).toThrow(/sword/);
  });
  it("throws an Error for a negative damage amount: -200", () => {
    expect(() => claimOn([{ type: "sword" }], damage("sword", -200))).toThrow(/-200/);
  });
  it("throws an Error when a claim refers to a step that is not an earlier quote (chosen reading)", () => {
    const steps = [claim(1), quote({ type: "sword" })];
    expect(() => runScenario({ customer: newcomer, steps })).toThrow(/policy.*1/i);
  });
  it("reimburses 50 % from exactly enchantment 8: dragon sword, damage 1000 -- payout 400", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("rounds payouts down: enchantment 9 sword, damage 901 -- 350.5 becomes 350 G", () => {
    const sword = { type: "sword", enchantment: 9 };
    expect(claimOn([sword], damage("sword", 901))).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("CLI answers the schema example -- premium 59, payout 100, remainingCap 1100", () => {
    const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [quote(amulet), claim(0, damage("amulet", 200))],
    });
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });
  it("CLI rejects an unknown item type -- non-zero exit, one-line error on stderr, empty stdout", () => {
    expectCliRejection([quote({ type: "broomstick" })], /broomstick/);
  });

  describe("validation", () => {
    it("quotes 4 runes without a block -- 100 base + 10 + 5 = 115 G", () => {
      expect(premiumFor(...times(4, { type: "rune" }))).toEqual([{ premium: 115 }]);
    });
    it("quotes 2 runes + 1 moonstone without a block -- 75 base, 87.5 becomes 88 G", () => {
      expect(premiumFor(...times(2, { type: "rune" }), { type: "moonstone" })).toEqual([
        { premium: 88 },
      ]);
    });
    it("gives no block price to 3 swords -- 300 base + 30 + 5 = 335 G", () => {
      expect(premiumFor(...times(3, { type: "sword" }))).toEqual([{ premium: 335 }]);
    });
    it("charges the curse on the cursed item only: cursed sword + amulet -- 160 + 50 + 16 + 5 = 231 G", () => {
      expect(premiumFor({ type: "sword", cursed: true }, { type: "amulet" })).toEqual([
        { premium: 231 },
      ]);
    });
    it("adds no surcharge at enchantment 4 -- 115 G", () => {
      expect(premiumFor({ type: "sword", enchantment: 4 })).toEqual([{ premium: 115 }]);
    });
    it("adds only the curse at enchantment 4 -- 165 G", () => {
      expect(premiumFor({ type: "sword", enchantment: 4, cursed: true })).toEqual([{ premium: 165 }]);
    });
    it("adds both surcharges to a cursed sword with enchantment 5 -- 195 G", () => {
      expect(premiumFor({ type: "sword", enchantment: 5, cursed: true })).toEqual([{ premium: 195 }]);
    });
    it("gives no loyalty discount at 1 year -- 115 G", () => {
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [quote({ type: "sword" })],
      });
      expect(results).toEqual([{ premium: 115 }]);
    });
    it("applies the follow-up discount to a third quote as well -- 100 G", () => {
      const sword = quote({ type: "sword" });
      const { results } = runScenario({ customer: newcomer, steps: [sword, sword, sword] });
      expect(results[2]).toEqual({ premium: 100 });
    });
    it("combines all modifiers: 3 years, second quote, cursed sword enchantment 7 -- 160 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [quote({ type: "potion" }), quote(sword)],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("does not count claims as contracts: quote, claim, quote -- second quote 100 G", () => {
      const sword = quote({ type: "sword" });
      const { results } = runScenario({
        customer: newcomer,
        steps: [sword, claim(0, damage("sword", 500)), sword],
      });
      expect(results).toEqual([
        { premium: 115 },
        { payout: 400, remainingCap: 1600 },
        { premium: 100 },
      ]);
    });
    it("pays dragon sword enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("pays dragon sword enchantment 5, damage 800 -- payout 700", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimOn([sword], damage("sword", 800))).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("pays steel sword enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("pays in full below the threshold: steel sword enchantment 7, damage 1000 -- payout 900", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimOn([sword], damage("sword", 1000))).toEqual({ payout: 900, remainingCap: 1100 });
    });
    it("ignores premium modifiers in the cap: cursed sword -- cap 2000", () => {
      expect(claimOn([{ type: "sword", cursed: true }])).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("ignores the block discount in the cap: sword + 3 runes -- cap 3500", () => {
      const items = [{ type: "sword" }, ...times(3, { type: "rune" })];
      expect(claimOn(items)).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it("insures two swords separately: two damages of 500 -- payout 800, cap 4000", () => {
      const hits = [damage("sword", 500), damage("sword", 500)];
      expect(claimOn(times(2, { type: "sword" }), ...hits)).toEqual({
        payout: 800,
        remainingCap: 3200,
      });
    });
    it("matches damages of one type to the insured items in order: enchantment 9 then 3 (chosen reading)", () => {
      const swords = [
        { type: "sword", enchantment: 9 },
        { type: "sword", enchantment: 3 },
      ];
      expect(claimOn(swords, damage("sword", 1000), damage("sword", 500))).toEqual({
        payout: 800,
        remainingCap: 3200,
      });
    });
    it("keeps a separate cap per policy", () => {
      const sword = quote({ type: "sword" });
      const hit = damage("sword", 1500);
      const { results } = runScenario({
        customer: newcomer,
        steps: [sword, sword, claim(0, hit), claim(1, hit)],
      });
      expect(results.slice(2)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });
    it("throws an Error for a damaged item of unknown type", () => {
      expect(() => claimOn([{ type: "sword" }], damage("broomstick", 200))).toThrow(/broomstick/);
    });
    it("CLI rejects damage to an uninsured item", () => {
      expectCliRejection([quote({ type: "sword" }), claim(0, damage("amulet", 200))], /amulet/);
    });
    it("CLI rejects more damages than insured items", () => {
      const hit = damage("sword", 500);
      expectCliRejection([quote({ type: "sword" }), claim(0, hit, hit)], /sword/);
    });
    it("CLI rejects a negative damage amount", () => {
      expectCliRejection([quote({ type: "sword" }), claim(0, damage("sword", -200))], /-200/);
    });
    it("CLI writes no partial results when a later step fails", () => {
      const steps = [
        quote({ type: "sword" }),
        claim(0, damage("sword", 500)),
        quote({ type: "broomstick" }),
      ];
      expectCliRejection(steps, /broomstick/);
    });
  });
});
