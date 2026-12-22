import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Item, type Scenario } from "./office.js";

function premium(items: Item[], yearsWithMHPCO = 0): number {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0].premium;
}

function components(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function claim(items: Item[], damages: { itemType: string; amount: number }[]): Record<string, number> {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: "quote", items },
    { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
  ] }).results[1];
}

function cli(scenario: Scenario) {
  return spawnSync("./claim-office", [], { input: JSON.stringify(scenario), encoding: "utf8" });
}

describe("MHPCO claim office", () => {
  it("empty quote costs 5 G and empty scenario returns no results", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [] })).toEqual({ results: [] });
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [] }] }))
      .toEqual({ results: [{ premium: 5 }] });
  });
  it("sword base 100 G yields first premium 115 G", () => {
    expect(premium([{ type: "sword" }])).toBe(115);
  });
  it("amulet base 60 G yields first premium 71 G", () => {
    expect(premium([{ type: "amulet" }])).toBe(71);
  });
  it("staff base 80 G yields first premium 93 G", () => {
    expect(premium([{ type: "staff" }])).toBe(93);
  });
  it("potion base 40 G yields first premium 49 G", () => {
    expect(premium([{ type: "potion" }])).toBe(49);
  });
  it("rune base 25 G yields first premium 33 G rounded up", () => {
    expect(premium([{ type: "rune" }])).toBe(33);
  });
  it("moonstone base 25 G yields first premium 33 G", () => {
    expect(premium([{ type: "moonstone" }])).toBe(33);
  });
  it("2, 4 and 7 runes cost base 50, 100 and 175 G: only exactly 3 qualify", () => {
    expect([2, 4, 7].map((count) => premium(components("rune", count)))).toEqual([60, 115, 198]);
  });
  it("3 runes cost base 60 G and first premium 71 G", () => {
    expect(premium(components("rune", 3))).toBe(71);
  });
  it("2 runes and 1 moonstone cost base 75 G, premium 88 G", () => {
    expect(premium([...components("rune", 2), { type: "moonstone" }])).toBe(88);
  });
  it("3 runes and 3 moonstones cost base 120 G, premium 137 G", () => {
    expect(premium([...components("rune", 3), ...components("moonstone", 3)])).toBe(137);
  });
  it("newcomer cursed steel sword enchantment 3 costs 165 G", () => {
    expect(premium([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("curse affects only sword in sword plus plain amulet: premium 231 G", () => {
    expect(premium([{ type: "sword", cursed: true }, { type: "amulet", cursed: false }])).toBe(231);
  });
  it("enchantment 5 adds 30 percent, enchantment 4 does not: 145 versus 115 G", () => {
    expect(premium([{ type: "sword", enchantment: 5 }])).toBe(145);
    expect(premium([{ type: "sword", enchantment: 4 }])).toBe(115);
    expect(premium([{ type: "sword", enchantment: 5 }, { type: "amulet" }])).toBe(211);
  });
  it("cursed enchantment 5 stacks additively: 195 G; cursed 4 costs 165 G", () => {
    expect([5, 4].map((enchantment) => premium([{ type: "sword", enchantment, cursed: true }]))).toEqual([195, 165]);
  });
  it("loyalty starts at exactly 2 years: sword 95 G versus 115 G at 1 year", () => {
    expect(premium([{ type: "sword" }], 2)).toBe(95);
    expect(premium([{ type: "sword" }], 1)).toBe(115);
    expect(premium([{ type: "sword", cursed: true }, { type: "amulet" }], 2)).toBe(199);
  });
  it("second contract keeps first insurance and gets 15 percent base discount: 100 G", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "sword", cursed: true }, { type: "amulet" }] },
    ] }).results).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 207 }]);
  });
  it("3-year customer's second cursed enchantment 7 sword costs 160 G", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
      { op: "quote", items: [{ type: "amulet" }] },
      { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
    ] }).results).toEqual([{ premium: 59 }, { premium: 160 }]);
  });
  it("premium 197.5 rounds to 198 only at the end, not per item", () => {
    expect(premium(components("rune", 7))).toBe(198);
    expect(premium([{ type: "rune" }, { type: "moonstone" }])).toBe(60);
  });
  it("sword insurance value 1000 caps payout at 2000, unaffected by cursed premium 165", () => {
    for (const cursed of [false, true]) {
      expect(claim([{ type: "sword", cursed }], [{ itemType: "sword", amount: 5000 }]))
        .toEqual({ payout: 2000, remainingCap: 0 });
    }
  });
  it("amulet insurance value 600 caps payout at 1200", () => {
    expect(claim([{ type: "amulet" }], [{ itemType: "amulet", amount: 5000 }]))
      .toEqual({ payout: 1200, remainingCap: 0 });
  });
  it("staff insurance value 800 caps payout at 1600", () => {
    expect(claim([{ type: "staff" }], [{ itemType: "staff", amount: 5000 }]))
      .toEqual({ payout: 1600, remainingCap: 0 });
  });
  it("potion insurance value 400 caps payout at 800", () => {
    expect(claim([{ type: "potion" }], [{ itemType: "potion", amount: 5000 }]))
      .toEqual({ payout: 800, remainingCap: 0 });
  });
  it("rune insurance value 250 caps payout at 500", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 5000 }]))
      .toEqual({ payout: 500, remainingCap: 0 });
  });
  it("moonstone insurance value 250 caps payout at 500", () => {
    expect(claim([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 5000 }]))
      .toEqual({ payout: 500, remainingCap: 0 });
  });
  it("steel enchantment 3 sword damage 500 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("rune damage 200 pays 100 G without material or enchantment", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it("dragon enchantment 8 and 9 damage 1000 each pay 400 G: half rule wins", () => {
    for (const enchantment of [8, 9]) {
      expect(claim([{ type: "sword", material: "dragon", enchantment }], [{ itemType: "sword", amount: 1000 }]))
        .toEqual({ payout: 400, remainingCap: 1600 });
    }
  });
  it("dragon enchantment 5 damage 800 pays 700 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]))
      .toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("steel enchantment 9 damage 1000 pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("sword 500 and amulet 300 damage pay 600 G with separate deductibles and cap 3200", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("two swords insure 2000 G, cap 4000; repeated damages each get a deductible", () => {
    expect(claim(components("sword", 2), [
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 3400 });
    expect(claim(components("sword", 2), [{ itemType: "sword", amount: 5000 }]))
      .toEqual({ payout: 4000, remainingCap: 0 });
    expect(claim([{ type: "sword", enchantment: 3 }, { type: "sword", enchantment: 9 }], [
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 1000 },
    ])).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("sword plus block of 3 runes insures 1750 G, cap 3500 despite block discount", () => {
    const items = [{ type: "sword" }, ...components("rune", 3)];
    expect(premium(items)).toBe(181);
    expect(claim(items, [{ itemType: "sword", amount: 5000 }]))
      .toEqual({ payout: 3500, remainingCap: 0 });
    expect(claim(items, [])).toEqual({ payout: 0, remainingCap: 3500 });
  });
  it("successive sword claims of 1500 pay 1400 then 600, remaining 600 then 0", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      ...Array.from({ length: 3 }, (): Scenario["steps"][number] => ({
        op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1500 }] },
      })),
    ] }).results).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it("raw payout 350.5 rounds down to 350 only after summing damage entries", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(claim([sword], [{ itemType: "sword", amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
    expect(claim([sword, sword], [
      { itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 },
    ])).toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("payout cannot be negative when damage is below deductible", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
    expect(claim(components("sword", 2), [
      { itemType: "sword", amount: 50 }, { itemType: "sword", amount: 500 },
    ])).toEqual({ payout: 400, remainingCap: 3600 });
  });
  it("policy references use quote step indices, independent caps and quote-only contract history", () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
      { op: "quote", items: [{ type: "amulet" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1700 }] } },
      { op: "quote", items: [{ type: "potion" }] },
      { op: "claim", policy: 2, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 300 }] } },
    ] }).results).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
      { payout: 100, remainingCap: 1100 }, { payout: 1600, remainingCap: 0 },
      { premium: 43 }, { payout: 200, remainingCap: 900 },
    ]);
  });
  it("CLI schema example returns premium 59, payout 100 and remainingCap 1100", () => {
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
  it("CLI rejects unknown quote broomstick: nonzero, stderr description, no stdout results", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "broomstick" }] },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("CLI rejects uninsured amulet or unknown damaged type: nonzero and stderr", () => {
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
  it("CLI rejects negative damage -200: nonzero and stderr", () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
    ] });
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("CLI rejects whole claim with two sword damages when only one sword is insured", () => {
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
});
