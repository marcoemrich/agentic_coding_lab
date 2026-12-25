import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };

const premiums = (years: number, ...quotes: Item[][]) =>
  processScenario({
    customer: { yearsWithMHPCO: years },
    steps: quotes.map((items) => ({ op: "quote" as const, items })),
  }).results.map((result) => ("premium" in result ? result.premium : undefined));

const sword: Item = { type: "sword" };
const amulet: Item = { type: "amulet" };

const runes = (count: number): Item[] => Array.from({ length: count }, () => ({ type: "rune" }));
const moonstones = (count: number): Item[] => Array.from({ length: count }, () => ({ type: "moonstone" }));

describe("quote", () => {
  it("T01 charges only the 5 G processing fee for an empty item list", () => {
    const outcome = processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] });
    expect(outcome).toEqual({ results: [{ premium: 5 }] });
  });
  it("T02 quotes a sword at 115 G (100 base + 10 first insurance + 5 fee)", () => {
    expect(premiums(0, [sword])).toEqual([115]);
  });
  it("T03 quotes an amulet at 71 G (60 base)", () => {
    expect(premiums(0, [amulet])).toEqual([71]);
  });
  it("T04 quotes a staff at 93 G (80 base)", () => {
    expect(premiums(0, [{ type: "staff" }])).toEqual([93]);
  });
  it("T05 quotes a potion at 49 G (40 base)", () => {
    expect(premiums(0, [{ type: "potion" }])).toEqual([49]);
  });
  it("T06 quotes a rune at 33 G (32.5 rounded up)", () => {
    expect(premiums(0, [{ type: "rune" }])).toEqual([33]);
  });
  it("T07 quotes a moonstone at 33 G (25 base)", () => {
    expect(premiums(0, [{ type: "moonstone" }])).toEqual([33]);
  });
  it("T08 sums the base premiums of a sword and an amulet to 181 G", () => {
    expect(premiums(0, [sword, amulet])).toEqual([181]);
  });
  it("T09 throws an Error when quoting an unknown item type (broomstick)", () => {
    expect(() => premiums(0, [{ type: "broomstick" }])).toThrow(Error);
  });
  it("T10 quotes 2 runes at 60 G (50 base)", () => {
    expect(premiums(0, runes(2))).toEqual([60]);
  });
  it("T11 quotes 3 runes at 71 G (block of 60 base)", () => {
    expect(premiums(0, runes(3))).toEqual([71]);
  });
  it("T12 quotes 4 runes at 115 G (100 base, no block)", () => {
    expect(premiums(0, runes(4))).toEqual([115]);
  });
  it("T13 quotes 7 runes at 198 G (175 base, 197.5 rounded up)", () => {
    expect(premiums(0, runes(7))).toEqual([198]);
  });
  it("T14 quotes 2 runes + 1 moonstone at 88 G (75 base, different types form no block)", () => {
    expect(premiums(0, [...runes(2), ...moonstones(1)])).toEqual([88]);
  });
  it("T15 quotes 3 runes + 3 moonstones at 137 G (two blocks, 120 base)", () => {
    expect(premiums(0, [...runes(3), ...moonstones(3)])).toEqual([137]);
  });
  it("T16 grants no block to 3 alike main items (3 swords: 335 G)", () => {
    expect(premiums(0, [sword, sword, sword])).toEqual([335]);
  });
  it("T17 quotes a newcomer's cursed sword (enchantment 3) at 165 G", () => {
    expect(premiums(0, [{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual([165]);
  });
  it("T18 applies the curse surcharge to the cursed item only (cursed sword + amulet: 231 G)", () => {
    expect(premiums(0, [{ ...sword, cursed: true }, amulet])).toEqual([231]);
  });
  it("T19 surcharges a sword of exactly enchantment 5 (145 G)", () => {
    expect(premiums(0, [{ ...sword, enchantment: 5 }])).toEqual([145]);
  });
  it("T20 does not surcharge a sword of enchantment 4 (115 G)", () => {
    expect(premiums(0, [{ ...sword, enchantment: 4 }])).toEqual([115]);
  });
  it("T21 applies both surcharges to a cursed sword of enchantment 5 (195 G)", () => {
    expect(premiums(0, [{ ...sword, enchantment: 5, cursed: true }])).toEqual([195]);
  });
  it("T22 applies only the curse surcharge to a cursed sword of enchantment 4 (165 G)", () => {
    expect(premiums(0, [{ ...sword, enchantment: 4, cursed: true }])).toEqual([165]);
  });
  it("T23 grants the loyalty discount at exactly 2 years (sword: 95 G)", () => {
    expect(premiums(2, [sword])).toEqual([95]);
  });
  it("T24 grants no loyalty discount at 1 year (sword: 115 G)", () => {
    expect(premiums(1, [sword])).toEqual([115]);
  });
  it("T25 discounts the second quote by 15 % (115 G then 100 G)", () => {
    expect(premiums(0, [sword], [sword])).toEqual([115, 100]);
  });
  it("T26 discounts every later quote, still charging first insurance (115, 100, 100 G)", () => {
    expect(premiums(0, [sword], [sword], [sword])).toEqual([115, 100, 100]);
  });
  it("T27 quotes a long-standing customer's second contract, cursed sword enchantment 7, at 160 G", () => {
    const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
    expect(premiums(3, [amulet], [cursedSword])[1]).toBe(160);
  });
});

type Damage = [itemType: string, amount: number];

const claimStep = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});

const claims = (items: Item[], ...incidents: Damage[][]) =>
  processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [{ op: "quote", items }, ...incidents.map((damages) => claimStep(0, ...damages))],
  }).results.slice(1);

describe("claim", () => {
  it("T28 pays 400 G for 500 G damage to a regular sword, remaining cap 1600 G", () => {
    const regularSword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claims([regularSword], [["sword", 500]])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("T29 pays 100 G for 200 G damage to a rune, remaining cap 400 G", () => {
    expect(claims(runes(1), [["rune", 200]])).toEqual([{ payout: 100, remainingCap: 400 }]);
  });
  it("T30 caps an amulet policy at 1200 G", () => {
    expect(claims([amulet], [["amulet", 200]])).toEqual([{ payout: 100, remainingCap: 1100 }]);
  });
  it("T31 caps a staff policy at 1600 G", () => {
    expect(claims([{ type: "staff" }], [["staff", 200]])).toEqual([{ payout: 100, remainingCap: 1500 }]);
  });
  it("T32 caps a potion policy at 800 G", () => {
    expect(claims([{ type: "potion" }], [["potion", 200]])).toEqual([{ payout: 100, remainingCap: 700 }]);
  });
  it("T33 caps a moonstone policy at 500 G", () => {
    expect(claims(moonstones(1), [["moonstone", 200]])).toEqual([{ payout: 100, remainingCap: 400 }]);
  });
  it("T34 applies one deductible per damaged item (sword 500 + amulet 300: 600 G, cap 3200 G)", () => {
    expect(claims([sword, amulet], [["sword", 500], ["amulet", 300]])).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("T35 pays nothing, never a negative amount, for damage below the deductible", () => {
    expect(claims([sword], [["sword", 50]])).toEqual([{ payout: 0, remainingCap: 2000 }]);
  });
  it("T36 reimburses 50 % for a steel sword of enchantment 9 (1000 G damage: 400 G)", () => {
    const highSword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claims([highSword], [["sword", 1000]])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("T37 reimburses 50 % at exactly enchantment 8, even for dragon material (400 G)", () => {
    const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(claims([dragonSword], [["sword", 1000]])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("T38 lets the 50 % rule win over dragon material at enchantment 9 (400 G)", () => {
    const dragonSword = { type: "sword", material: "dragon", enchantment: 9 };
    expect(claims([dragonSword], [["sword", 1000]])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("T39 reimburses a dragon-material sword of enchantment 5 fully (800 G damage: 700 G)", () => {
    const dragonSword = { type: "sword", material: "dragon", enchantment: 5 };
    expect(claims([dragonSword], [["sword", 800]])).toEqual([{ payout: 700, remainingCap: 1300 }]);
  });
  it("T40 reimburses fully at enchantment 7 (1000 G damage: 900 G)", () => {
    expect(claims([{ ...sword, enchantment: 7 }], [["sword", 1000]])).toEqual([{ payout: 900, remainingCap: 1100 }]);
  });
  it("T41 rounds a 350.5 G payout down to 350 G", () => {
    expect(claims([{ ...sword, enchantment: 8 }], [["sword", 901]])).toEqual([{ payout: 350, remainingCap: 1650 }]);
  });
  it("T42 rounds only the total payout, not each entry (350.5 + 350.5 = 701 G)", () => {
    const enchanted = { ...sword, enchantment: 8 };
    expect(claims([enchanted, enchanted], [["sword", 901], ["sword", 901]])).toEqual([{ payout: 701, remainingCap: 3299 }]);
  });
  it("T43 caps two swords at 4000 G and deducts per damaged sword", () => {
    const twoSwords = [sword, { ...sword, enchantment: 9 }];
    expect(claims(twoSwords, [["sword", 1000], ["sword", 1000]])).toEqual([{ payout: 1300, remainingCap: 2700 }]);
  });
  it("T44 throws an Error when more damages of a type than insured items are claimed", () => {
    expect(() => claims([sword], [["sword", 500], ["sword", 500]])).toThrow(Error);
  });
  it("T45 throws an Error when the damaged item is not part of the policy", () => {
    expect(() => claims([sword], [["amulet", 200]])).toThrow(Error);
  });
  it("T46 throws an Error when the damaged item type is unknown", () => {
    expect(() => claims([sword], [["broomstick", 200]])).toThrow(Error);
  });
  it("T47 throws an Error for a negative damage amount (-200)", () => {
    expect(() => claims([sword], [["sword", -200]])).toThrow(Error);
  });
  it("T48 bases the cap of a sword + 3 runes on unblocked item values (3500 G)", () => {
    expect(claims([sword, ...runes(3)], [["sword", 200]])).toEqual([{ payout: 100, remainingCap: 3400 }]);
  });
  it("T49 does not raise the cap for premium surcharges (cursed sword: 2000 G)", () => {
    expect(claims([{ ...sword, cursed: true }], [["sword", 100]])).toEqual([{ payout: 0, remainingCap: 2000 }]);
  });
  it("T50 reduces successive claims to the remaining cap (1400 G / 600, then 600 G / 0)", () => {
    expect(claims([sword], [["sword", 1500]], [["sword", 1500]])).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("T51 settles each claim against the policy of the referenced step, claims not counting as contracts", () => {
    const outcome = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [sword] },
        claimStep(0, ["sword", 500]),
        { op: "quote", items: [amulet] },
        claimStep(2, ["amulet", 200]),
        claimStep(0, ["sword", 500]),
      ],
    });
    expect(outcome.results).toEqual([
      { premium: 115 },
      { payout: 400, remainingCap: 1600 },
      { premium: 62 },
      { payout: 100, remainingCap: 1100 },
      { payout: 400, remainingCap: 1200 },
    ]);
  });
});

const runCli = (scenario: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

describe("claim-office CLI", () => {
  it("T52 writes one result per step for the schema example", () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(run.status).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("T53 exits non-zero with stderr and no stdout for an unknown quote item", () => {
    const run = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [{ type: "broomstick" }] }] });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("broomstick");
    expect(run.stdout).toBe("");
  });
  it("T54 exits non-zero with stderr for a damage outside the policy", () => {
    const run = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [sword] }, claimStep(0, ["amulet", 200])] });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("amulet");
  });
  it("T55 exits non-zero with stderr for a negative damage amount", () => {
    const run = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [sword] }, claimStep(0, ["sword", -200])] });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("-200");
  });
});
