import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Damage, type Item, type Scenario } from "./office.js";

function cli(scenario: Scenario) {
  return spawnSync("./claim-office", [], { input: JSON.stringify(scenario), encoding: "utf8", timeout: 10000 });
}

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];
}

const copies = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

function claim(items: Item[], damages: Damage[]) {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: "quote", items },
    { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
  ] }).results[1];
}

describe("MHPCO claim office", () => {
  it("01 empty item list costs only the 5 G processing fee", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] }))
      .toEqual({ results: [{ premium: 5 }] });
  });
  it("02 sword base 100 G produces a 115 G first quote", () => {
    expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("03 amulet base 60 G produces a 71 G first quote", () => {
    expect(quote([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("04 staff base 80 G produces a 93 G first quote", () => {
    expect(quote([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("05 potion base 40 G produces a 49 G first quote", () => {
    expect(quote([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("06 rune and moonstone each have 25 G base and 33 G first premium", () => {
    for (const type of ["rune", "moonstone"]) {
      expect(quote([{ type }])).toEqual({ premium: 33 });
    }
  });
  it("07 exactly three alike components: 2/3/4/7 runes base 50/60/100/175 G", () => {
    for (const [count, base] of [[2, 50], [3, 60], [4, 100], [7, 175]]) {
      expect(quote(copies("rune", count))).toEqual({ premium: Math.ceil(base + base * 0.1 + 5) });
    }
  });
  it("08 types define alike: 2 runes + moonstone base 75; two triples base 120 G", () => {
    expect(quote([...copies("rune", 2), { type: "moonstone" }])).toEqual({ premium: 88 });
    expect(quote([...copies("rune", 3), ...copies("moonstone", 3)])).toEqual({ premium: 137 });
  });
  it("09 curse adds 50 percent only on affected items: newcomer sword 165, mixed 231 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    expect(quote([sword])).toEqual({ premium: 165 });
    expect(quote([sword, { type: "amulet" }])).toEqual({ premium: 231 });
  });
  it("10 enchantment 5 adds 30 percent, 4 does not; curse adds independently", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
    expect(quote([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    expect(quote([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
    expect(quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }])).toEqual({ premium: 211 });
  });
  it("11 loyalty starts at exactly 2 years and subtracts 20 percent of policy base", () => {
    expect(quote([{ type: "sword" }], 1)).toEqual({ premium: 115 });
    expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }], 3)).toEqual({ premium: 199 });
  });
  it("12 second contract keeps initial surcharge: loyal cursed enchanted sword 160 G", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
      { op: "quote", items: [{ type: "staff" }] },
      { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
      { op: "quote", items: [{ type: "amulet" }] },
    ] }).results).toEqual([{ premium: 77 }, { premium: 160 }, { premium: 50 }]);
  });
  it("13 premium 197.5 rounds to 198; intermediate fractions are not rounded", () => {
    expect(quote(copies("rune", 7))).toEqual({ premium: 198 });
    expect(quote(copies("rune", 2).map(item => ({ ...item, cursed: true })))).toEqual({ premium: 85 });
  });
  it("14 regular steel sword enchantment 3 damage 500 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("15 rune damage 200 pays 100 G with no material or enchantment", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("16 enchantment 8/9 halves damage before deductible, overriding dragon; dragon 5 pays 700 G", () => {
    for (const [material, enchantment, amount, payout] of [
      ["dragon", 8, 1000, 400], ["dragon", 9, 1000, 400],
      ["steel", 9, 1000, 400], ["dragon", 5, 800, 700],
    ] as const) {
      expect(claim([{ type: "sword", material, enchantment }], [{ itemType: "sword", amount }]))
        .toEqual({ payout, remainingCap: 2000 - payout });
    }
  });
  it("17 sword 500 and amulet 300 damage pay 600 G with separate deductibles", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])).toMatchObject({ payout: 600 });
  });
  it("18 two insured swords have cap 4000 G and each damage gets a deductible", () => {
    expect(claim(copies("sword", 2), [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 3400 });
    expect(claim(copies("sword", 2), [{ itemType: "sword", amount: 3000 }, { itemType: "sword", amount: 3000 }]))
      .toEqual({ payout: 4000, remainingCap: 0 });
  });
  it("19 excess damage entries reject the whole claim via CLI nonzero status", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages: [
        { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 },
      ] } },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("20 independent insurance values sword/amulet/staff/potion/rune/moonstone set double caps", () => {
    for (const [type, value] of [
      ["sword", 1000], ["amulet", 600], ["staff", 800], ["potion", 400], ["rune", 250], ["moonstone", 250],
    ] as const) {
      expect(claim([{ type }], [{ itemType: type, amount: 10000 }])).toEqual({ payout: value * 2, remainingCap: 0 });
    }
  });
  it("21 sword and amulet insurance sum 1600 G sets cap 3200 G", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [{ itemType: "sword", amount: 10000 }]))
      .toEqual({ payout: 3200, remainingCap: 0 });
  });
  it("22 cursed sword premium 165 G still has cap 2000 G", () => {
    expect(quote([{ type: "sword", cursed: true }])).toEqual({ premium: 165 });
    expect(claim([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 10000 }]))
      .toEqual({ payout: 2000, remainingCap: 0 });
  });
  it("23 sword and three runes have insurance sum 1750 G despite block discount", () => {
    const items = [{ type: "sword" }, ...copies("rune", 3)];
    expect(quote(items)).toEqual({ premium: 181 });
    expect(claim(items, [{ itemType: "sword", amount: 10000 }])).toEqual({ payout: 3500, remainingCap: 0 });
  });
  it("24 successive sword claims pay 1400 then 600 G, leaving caps 600 then zero", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] } },
    ] }).results).toEqual([{ premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it("25 payout 350.5 floors to 350; two fractional reimbursements sum before rounding", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(claim([sword], [{ itemType: "sword", amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
    expect(claim([sword, sword], [{ itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 }]))
      .toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("26 deductible cannot produce negative payout and exhausted cap pays zero", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual({ payout: 0, remainingCap: 2000 });
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 50 }, { itemType: "amulet", amount: 300 },
    ])).toEqual({ payout: 200, remainingCap: 3000 });
    expect(claim([{ type: "sword" }], [])).toEqual({ payout: 0, remainingCap: 2000 });
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 10000 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
    ] }).results[2]).toEqual({ payout: 0, remainingCap: 0 });
  });
  it("27 unknown quote type exits nonzero, writes stderr and no stdout results", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "broomstick" }] },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("28 uninsured and unknown claim types exit nonzero and write stderr", () => {
    for (const itemType of ["amulet", "broomstick"]) {
      const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType, amount: 200 }] } },
      ] });
      expect(result.error).toBeUndefined();
      expect(result.status).not.toBe(0);
      expect(result.stderr.trim()).not.toBe("");
      expect(result.stdout).toBe("");
    }
  });
  it("29 negative damage amount exits nonzero and writes stderr", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("30 executable claim-office reads stdin JSON and preserves step indices and output order", () => {
    const result = cli({ customer: { yearsWithMHPCO: 5 }, steps: [
      { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ results: [
      { premium: 59 }, { payout: 100, remainingCap: 1100 }, { premium: 80 },
      { payout: 400, remainingCap: 1600 }, { payout: 100, remainingCap: 1000 },
    ] });
    const empty = cli({ customer: { yearsWithMHPCO: 0 }, steps: [] });
    expect(empty.status).toBe(0);
    expect(JSON.parse(empty.stdout)).toEqual({ results: [] });
  });
});
