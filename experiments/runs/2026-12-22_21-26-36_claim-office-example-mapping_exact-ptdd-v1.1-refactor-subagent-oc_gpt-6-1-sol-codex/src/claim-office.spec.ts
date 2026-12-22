import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Damage, type Item, type Scenario } from "./claim-office.js";

function cli(scenario: Scenario) {
  return spawnSync("./claim-office", [], { input: JSON.stringify(scenario), encoding: "utf8" });
}

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];
}

function items(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function claim(insuredItems: Item[], damages: Damage[]) {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: "quote", items: insuredItems },
    { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
  ] }).results[1];
}

function expectRejectedClaim(insuredItems: Item[], damages: Damage[]) {
  const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: "quote", items: insuredItems },
    { op: "claim", policy: 0, incident: { cause: "fire", damages } },
  ] });
  expect(result.error).toBeUndefined();
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
}

describe("MHPCO claim office", () => {
  it("01 empty items cost only the 5 G processing fee", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] }))
      .toEqual({ results: [{ premium: 5 }] });
  });
  it("02 sword base 100 plus first insurance costs 115 G", () => {
    expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("03 amulet base 60 plus first insurance costs 71 G", () => {
    expect(quote([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("04 staff base 80 plus first insurance costs 93 G", () => {
    expect(quote([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("05 potion base 40 plus first insurance costs 49 G", () => {
    expect(quote([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("06 rune base 25 rounds the premium up to 33 G", () => {
    expect(quote([{ type: "rune" }])).toEqual({ premium: 33 });
  });
  it("07 moonstone base 25 rounds the premium up to 33 G", () => {
    expect(quote([{ type: "moonstone" }])).toEqual({ premium: 33 });
  });
  it("08 two runes base 50 cost 60 G", () => {
    expect(quote(items("rune", 2))).toEqual({ premium: 60 });
  });
  it("09 exactly three runes base 60 cost 71 G", () => {
    expect(quote(items("rune", 3))).toEqual({ premium: 71 });
  });
  it("10 four runes have no block: base 100 costs 115 G", () => {
    expect(quote(items("rune", 4))).toEqual({ premium: 115 });
  });
  it("11 seven runes base 175 yield 197.5 rounded up to 198 G", () => {
    expect(quote(items("rune", 7))).toEqual({ premium: 198 });
  });
  it("12 two runes and one moonstone base 75 cost 88 G", () => {
    expect(quote([...items("rune", 2), { type: "moonstone" }])).toEqual({ premium: 88 });
  });
  it("13 three runes and three moonstones base 120 cost 137 G", () => {
    expect(quote([...items("rune", 3), ...items("moonstone", 3)])).toEqual({ premium: 137 });
  });
  it("14 newcomer cursed sword costs 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
  });
  it("15 cursed sword at enchantment 5 stacks surcharges to 195 G", () => {
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
  });
  it("16 enchantment 4 has no surcharge: plain 115 G, cursed 165 G", () => {
    expect(quote([{ type: "sword", enchantment: 4, cursed: false }])).toEqual({ premium: 115 });
    expect(quote([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
  });
  it("17 exactly two years earns loyalty: sword costs 95 G", () => {
    expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
  });
  it("18 one year earns no loyalty: sword costs 115 G", () => {
    expect(quote([{ type: "sword" }], 1)).toEqual({ premium: 115 });
  });
  it("19 cursed sword and plain amulet: base 160 plus curse 50 costs 231 G", () => {
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
  });
  it("20 high enchantment affects only its item: sword and amulet cost 261 G", () => {
    expect(quote([{ type: "sword", cursed: true, enchantment: 5 }, { type: "amulet" }])).toEqual({ premium: 261 });
  });
  it("21 three-year customer's second cursed enchanted sword costs 160 G; first costs 175 G", () => {
    const sword: Item = { type: "sword", material: "steel", cursed: true, enchantment: 7 };
    expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
      { op: "quote", items: [sword] }, { op: "quote", items: [{ ...sword }] },
    ] })).toEqual({ results: [{ premium: 175 }, { premium: 160 }] });
  });
  it("22 regular steel enchantment 3 sword damage 500 pays 400, remaining cap 1600 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("23 rune damage 200 pays 100, remaining cap 400 G", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it("24 amulet insurance value 600: damage 200 pays 100, remaining cap 1100 G", () => {
    expect(claim([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("25 staff insurance value 800: damage 200 pays 100, remaining cap 1500 G", () => {
    expect(claim([{ type: "staff" }], [{ itemType: "staff", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 1500 });
  });
  it("26 potion insurance value 400: damage 200 pays 100, remaining cap 700 G", () => {
    expect(claim([{ type: "potion" }], [{ itemType: "potion", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 700 });
  });
  it("27 moonstone insurance value 250: damage 200 pays 100, remaining cap 400 G", () => {
    expect(claim([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it("28 dragon sword at enchantment 8 damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("29 dragon sword at enchantment 9 damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("30 dragon sword at enchantment 5 damage 800 pays 700 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]))
      .toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("31 steel sword at enchantment 9 damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("32 sword and amulet damage 500 and 300 pay 600, remaining cap 2600 G", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("33 two swords insure 2000 with cap 4000 G", () => {
    expect(claim(items("sword", 2), [])).toEqual({ payout: 0, remainingCap: 4000 });
  });
  it("34 two sword damage entries each deduct 100: damage 500 each pays 800 G", () => {
    expect(claim(items("sword", 2), [
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 },
    ])).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("35 cursed sword premium 165 still has cap 2000 G", () => {
    expect(quote([{ type: "sword", cursed: true }])).toEqual({ premium: 165 });
    expect(claim([{ type: "sword", cursed: true }], [])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("36 sword and three runes insure 1750 with cap 3500 G", () => {
    expect(claim([{ type: "sword" }, ...items("rune", 3)], []))
      .toEqual({ payout: 0, remainingCap: 3500 });
  });
  it("37 successive sword claims of 1500 pay 1400 then 600, leaving 600 then 0 G", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] } },
      { op: "claim", policy: 0, incident: { cause: "flood", damages: [{ itemType: "sword", amount: 1500 }] } },
    ] })).toEqual({ results: [
      { premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ] });
  });
  it("38 enchanted damage 901 yields 350.5 rounded down to 350 G", () => {
    expect(claim([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("39 keep intermediate fractions: two enchanted damages 901 pay 701 G", () => {
    expect(claim([{ type: "sword", enchantment: 8 }, { type: "sword", enchantment: 8 }], [
      { itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 },
    ])).toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("40 damage below deductible pays zero, never a negative payout (adopted reading)", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 20 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("41 unknown quote type exits nonzero with stderr and no stdout results", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "broomstick" }] },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("42 uninsured amulet damage exits nonzero with stderr", () => {
    expectRejectedClaim([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }]);
  });
  it("43 unknown damage type exits nonzero with stderr", () => {
    expectRejectedClaim([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }]);
  });
  it("44 negative damage -200 exits nonzero with stderr", () => {
    expectRejectedClaim([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]);
  });
  it("45 excess sword damage entries reject the whole claim with nonzero status", () => {
    expectRejectedClaim([{ type: "sword" }], [
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 },
    ]);
  });
  it("46 policies use quote step indices, claims do not count as contracts, caps stay independent", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
      { op: "quote", items: [{ type: "amulet" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1800 }] } },
      { op: "quote", items: [{ type: "potion" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ] })).toEqual({ results: [
      { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
      { payout: 100, remainingCap: 1100 }, { payout: 1600, remainingCap: 0 },
      { premium: 43 }, { payout: 100, remainingCap: 1000 },
    ] });
  });
  it("47 claim-office CLI schema example returns premium 59, payout 100 and remainingCap 1100", () => {
    const result = cli({ customer: { yearsWithMHPCO: 5 }, steps: [
      { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ results: [
      { premium: 59 }, { payout: 100, remainingCap: 1100 },
    ] });
  });
  it("48 CLI empty scenario returns an empty results array", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [] });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ results: [] });
  });
  it("49 plain sword at enchantment 5 gets the 30 percent surcharge: 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5, cursed: false }])).toEqual({ premium: 145 });
  });
});
