import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Damage, type Item, type Scenario } from "./office.js";

function cli(scenario: Scenario) {
  return spawnSync("./claim-office", [], { input: JSON.stringify(scenario), encoding: "utf8" });
}

function expectRejected(scenario: Scenario) {
  const result = cli(scenario);
  expect(result.error).toBeUndefined();
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
}

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];
}

function components(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function claim(items: Item[], damages: Damage[]) {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: "quote", items },
    { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
  ] }).results[1];
}

describe("MHPCO claim office", () => {
  it("01 empty items cost only the 5 G processing fee", () => {
    expect(quote([])).toEqual({ premium: 5 });
  });
  it("02 plain sword costs 115 G including first insurance", () => {
    expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("03 plain amulet costs 71 G including first insurance", () => {
    expect(quote([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("04 plain staff costs 93 G including first insurance", () => {
    expect(quote([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("05 plain potion costs 49 G including first insurance", () => {
    expect(quote([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("06 one rune costs 33 G after rounding 32.5 up", () => {
    expect(quote([{ type: "rune" }])).toEqual({ premium: 33 });
  });
  it("07 one moonstone costs 33 G after rounding 32.5 up", () => {
    expect(quote([{ type: "moonstone" }])).toEqual({ premium: 33 });
  });
  it("08 two runes have base 50 G and premium 60 G", () => {
    expect(quote(components("rune", 2))).toEqual({ premium: 60 });
  });
  it("09 exactly three runes have base 60 G and premium 71 G", () => {
    expect(quote(components("rune", 3))).toEqual({ premium: 71 });
  });
  it("10 four runes have base 100 G and premium 115 G, no block", () => {
    expect(quote(components("rune", 4))).toEqual({ premium: 115 });
  });
  it("11 seven runes have base 175 G and premium 198 G, no intermediate rounding", () => {
    expect(quote(components("rune", 7))).toEqual({ premium: 198 });
  });
  it("12 two runes and one moonstone have base 75 G and premium 88 G", () => {
    expect(quote([...components("rune", 2), { type: "moonstone" }])).toEqual({ premium: 88 });
  });
  it("13 three runes and three moonstones have base 120 G and premium 137 G", () => {
    expect(quote([...components("rune", 3), ...components("moonstone", 3)]))
      .toEqual({ premium: 137 });
  });
  it("14 newcomer cursed sword costs 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }]))
      .toEqual({ premium: 165 });
  });
  it("15 cursed sword and plain amulet cost 231 G, curse adds only 50 G", () => {
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }]))
      .toEqual({ premium: 231 });
  });
  it("16 exactly two years gives loyalty discount, sword costs 95 G", () => {
    expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
  });
  it("17 one year gives no loyalty discount, sword costs 115 G", () => {
    expect(quote([{ type: "sword" }], 1)).toEqual({ premium: 115 });
  });
  it("18 enchantment five sword costs 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
  });
  it("19 cursed enchantment five sword costs 195 G, additive surcharges", () => {
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
  });
  it("20 enchantment four sword costs 115 G, cursed costs 165 G", () => {
    expect(quote([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    expect(quote([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
  });
  it("21 long-standing second quote of cursed enchantment seven sword costs 160 G", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
      { op: "quote", items: [{ type: "amulet" }] },
      { op: "quote", items: [{ type: "sword", cursed: true, material: "steel", enchantment: 7 }] },
    ] }).results).toEqual([{ premium: 59 }, { premium: 160 }]);
  });
  it("22 loyalty and enchantment scope on multiple items gives 179 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }], 2))
      .toEqual({ premium: 179 });
  });
  it("23 regular steel enchantment three sword damage 500 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }],
      [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("24 rune damage 200 pays 100 G with cap remaining 400 G", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it("25 dragon sword enchantment eight damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 8 }],
      [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("26 dragon sword enchantment nine damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 9 }],
      [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("27 dragon sword enchantment five damage 800 pays 700 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }],
      [{ itemType: "sword", amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("28 steel sword enchantment nine damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 9 }],
      [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("29 sword damage 500 and amulet damage 300 pay 600 G with separate deductibles", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("30 two swords insure 2000 G with cap 4000 G and separate damage deductibles", () => {
    const items = [{ type: "sword" }, { type: "sword" }];
    expect(claim(items, [])).toEqual({ payout: 0, remainingCap: 4000 });
    expect(claim(items, [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 3400 });
  });
  it("31 sword and amulet insure 1600 G with cap 3200 G", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], []))
      .toEqual({ payout: 0, remainingCap: 3200 });
  });
  it("32 cursed sword premium 165 G does not increase its 2000 G cap", () => {
    const items = [{ type: "sword", cursed: true }];
    expect(quote(items)).toEqual({ premium: 165 });
    expect(claim(items, [])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("33 sword and three runes insure 1750 G with cap 3500 G despite block discount", () => {
    expect(claim([{ type: "sword" }, ...components("rune", 3)], []))
      .toEqual({ payout: 0, remainingCap: 3500 });
  });
  it("34 staff insurance value 800 G produces cap 1600 G", () => {
    expect(claim([{ type: "staff" }], [])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it("35 potion insurance value 400 G produces cap 800 G", () => {
    expect(claim([{ type: "potion" }], [])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it("36 moonstone insurance value 250 G produces cap 500 G", () => {
    expect(claim([{ type: "moonstone" }], [])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("37 successive sword claims of 1500 pay 1400 then 600 G, exhausting cap", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      ...Array.from({ length: 3 }, () => ({ op: "claim" as const, policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] } })),
    ] }).results).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it("38 fractional payout 350.5 rounds down to 350 G only at the end", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(claim([sword], [{ itemType: "sword", amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
    expect(claim([sword, sword], [
      { itemType: "sword", amount: 901 }, { itemType: "sword", amount: 301 },
    ])).toEqual({ payout: 401, remainingCap: 3599 });
  });
  it("39 damage below deductible pays zero and preserves cap", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("40 policies use zero-based step indices, independent caps, and quote-only contract history", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
      { op: "quote", items: [{ type: "amulet" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
      { op: "quote", items: [{ type: "sword" }] },
    ] }).results).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
      { payout: 100, remainingCap: 1100 }, { payout: 400, remainingCap: 1200 }, { premium: 100 },
    ]);
  });
  it("41 schema CLI example returns premium 59 G, payout 100 G, remaining cap 1100 G", () => {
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
  it("42 unknown quote type exits nonzero, stderr description, empty stdout", () => {
    expectRejected({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "broomstick" }] },
    ] });
  });
  it("43 uninsured amulet damage exits nonzero, stderr description, empty stdout", () => {
    expectRejected({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ] });
  });
  it("44 unknown damage type exits nonzero, stderr description, empty stdout", () => {
    expectRejected({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "broomstick", amount: 200 }] } },
    ] });
  });
  it("45 excess same-type damage entries reject the whole claim with nonzero exit", () => {
    expectRejected({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [
        { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 },
      ] } },
    ] });
  });
  it("46 negative damage amount rejects the whole claim with nonzero exit and stderr", () => {
    expectRejected({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }, { type: "amulet" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [
        { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: -200 },
      ] } },
    ] });
  });
});
