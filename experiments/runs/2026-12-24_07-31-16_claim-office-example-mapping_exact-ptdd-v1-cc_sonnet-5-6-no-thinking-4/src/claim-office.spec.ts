import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario } from "./scenario.js";
import { basePremium, type Item } from "./tariff.js";

const of = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));

const quote = (items: Item[], years = 0) =>
  processScenario({ customer: { yearsWithMHPCO: years }, steps: [{ op: "quote" as const, items }] }).results[0];

const damage = (itemType: string, amount: number) => ({ itemType, amount });

const claim = (items: Item[], damages: ReturnType<typeof damage>[]) =>
  processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote" as const, items },
      { op: "claim" as const, policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  }).results[1];

const runCli = (scenario: object) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });

describe("MHPCO claim office", () => {
  it("T01 quotes an empty item list at 5 G (processing fee only)", () => {
    const result = processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote" as const, items: [] }] });
    expect(result).toEqual({ results: [{ premium: 5 }] });
  });
  it("T02 sword base premium is 100 G", () => {
    expect(basePremium([{ type: "sword" }])).toBe(100);
  });
  it("T03 amulet base premium is 60 G", () => {
    expect(basePremium([{ type: "amulet" }])).toBe(60);
  });
  it("T04 staff base premium is 80 G", () => {
    expect(basePremium([{ type: "staff" }])).toBe(80);
  });
  it("T05 potion base premium is 40 G", () => {
    expect(basePremium([{ type: "potion" }])).toBe(40);
  });
  it("T06 rune base premium is 25 G", () => {
    expect(basePremium([{ type: "rune" }])).toBe(25);
  });
  it("T07 moonstone base premium is 25 G", () => {
    expect(basePremium([{ type: "moonstone" }])).toBe(25);
  });
  it("T08 2 runes have base premium 50 G", () => {
    expect(basePremium(of("rune", 2))).toBe(50);
  });
  it("T09 3 runes have block base premium 60 G", () => {
    expect(basePremium(of("rune", 3))).toBe(60);
  });
  it("T10 4 runes have base premium 100 G (block requires exactly 3)", () => {
    expect(basePremium(of("rune", 4))).toBe(100);
  });
  it("T11 7 runes have base premium 175 G", () => {
    expect(basePremium(of("rune", 7))).toBe(175);
  });
  it("T12 2 runes + 1 moonstone have base premium 75 G (alike = same type)", () => {
    expect(basePremium([...of("rune", 2), ...of("moonstone", 1)])).toBe(75);
  });
  it("T13 3 runes + 3 moonstones have base premium 120 G (two blocks)", () => {
    expect(basePremium([...of("rune", 3), ...of("moonstone", 3)])).toBe(120);
  });
  it("T14 newcomer plain sword quotes 115 G (first insurance + fee)", () => {
    expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("T15 newcomer cursed sword quotes 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
  });
  it("T16 cursed surcharge applies only to the cursed item: sword + amulet quotes 231 G", () => {
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
  });
  it("T17 enchantment 5 sword quotes 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
  });
  it("T18 enchantment 4 sword has no enchantment surcharge: 115 G", () => {
    expect(quote([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
  });
  it("T19 cursed enchantment 5 sword gets both surcharges: 195 G", () => {
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
  });
  it("T20 customer with exactly 2 years gets loyalty discount: 95 G", () => {
    expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
  });
  it("T21 customer with 1 year gets no loyalty discount: 115 G", () => {
    expect(quote([{ type: "sword" }], 1)).toEqual({ premium: 115 });
  });
  it("T22 second quote of a scenario gets 15 % follow-up discount: 100 G", () => {
    const step = { op: "quote" as const, items: [{ type: "sword" }] };
    const result = processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [step, step] });
    expect(result).toEqual({ results: [{ premium: 115 }, { premium: 100 }] });
  });
  it("T23 long-standing customer's second contract, cursed enchantment 7 sword: 160 G", () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: "quote" as const, items: [{ type: "amulet" }] },
        { op: "quote" as const, items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
      ],
    });
    expect(result.results[1]).toEqual({ premium: 160 });
  });
  it("T24 premium 197.5 G is rounded up to 198 G", () => {
    expect(quote(of("rune", 7))).toEqual({ premium: 198 });
  });
  it("T25 cursed rune in a block is surcharged on its share of the block (chosen reading): 81 G", () => {
    expect(quote([{ type: "rune", cursed: true }, ...of("rune", 2)])).toEqual({ premium: 81 });
  });
  it("T26 throws RangeError when quoting an unknown item type", () => {
    expect(() => quote([{ type: "broomstick" }])).toThrow(RangeError);
  });
  it("T27 regular sword damage 500 G pays 400 G, remaining cap 1600 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claim([sword], [damage("sword", 500)])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("T28 rune damage 200 G pays 100 G", () => {
    expect(claim([{ type: "rune" }], [damage("rune", 200)])).toMatchObject({ payout: 100 });
  });
  it("T29 deductible applies per damaged item: sword 500 + amulet 300 pays 600 G", () => {
    const result = claim([{ type: "sword" }, { type: "amulet" }], [damage("sword", 500), damage("amulet", 300)]);
    expect(result).toMatchObject({ payout: 600 });
  });
  it("T30 dragon sword enchantment 8 damage 1000 G pays 400 G", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(claim([sword], [damage("sword", 1000)])).toMatchObject({ payout: 400 });
  });
  it("T31 dragon sword enchantment 9 damage 1000 G pays 400 G", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 9 };
    expect(claim([sword], [damage("sword", 1000)])).toMatchObject({ payout: 400 });
  });
  it("T32 dragon sword enchantment 5 damage 800 G pays 700 G", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 5 };
    expect(claim([sword], [damage("sword", 800)])).toMatchObject({ payout: 700 });
  });
  it("T33 steel sword enchantment 9 damage 1000 G pays 400 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claim([sword], [damage("sword", 1000)])).toMatchObject({ payout: 400 });
  });
  it("T34 enchantment 7 sword damage 1000 G is fully reimbursed: 900 G", () => {
    expect(claim([{ type: "sword", enchantment: 7 }], [damage("sword", 1000)])).toMatchObject({ payout: 900 });
  });
  it("T35 payout 350.5 G is rounded down to 350 G", () => {
    expect(claim([{ type: "sword", enchantment: 9 }], [damage("sword", 901)])).toMatchObject({ payout: 350 });
  });
  it("T36 damage below the deductible pays 0 G (chosen reading: never negative)", () => {
    expect(claim([{ type: "sword" }], [damage("sword", 50)])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("T37 two swords: each damage entry has its own deductible, cap 4000 G", () => {
    const swords = of("sword", 2);
    expect(claim(swords, [damage("sword", 500), damage("sword", 500)])).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("T38 throws RangeError when more damage entries of a type than the policy covers", () => {
    expect(() => claim(of("sword", 1), [damage("sword", 500), damage("sword", 500)])).toThrow(RangeError);
  });
  it("T39 sword + amulet policy has cap 3200 G", () => {
    const result = claim([{ type: "sword" }, { type: "amulet" }], [damage("sword", 500)]);
    expect(result).toEqual({ payout: 400, remainingCap: 2800 });
  });
  it("T40 cursed sword cap is 2000 G (premium modifiers do not raise it)", () => {
    expect(claim([{ type: "sword", cursed: true }], [damage("sword", 500)])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("T41 sword + 3 runes: block does not reduce insurance sum, cap 3500 G", () => {
    const result = claim([{ type: "sword" }, ...of("rune", 3)], [damage("sword", 500)]);
    expect(result).toEqual({ payout: 400, remainingCap: 3100 });
  });
  it("T42 successive 1500 G claims pay 1400 then 600 G, cap 600 then 0 G", () => {
    const step = { op: "claim" as const, policy: 0, incident: { cause: "fire", damages: [damage("sword", 1500)] } };
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote" as const, items: [{ type: "sword" }] }, step, step],
    });
    expect(result.results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("T50 staff insurance value is 800 G: cap 1600 G", () => {
    expect(claim([{ type: "staff" }], [damage("staff", 100)])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it("T51 potion insurance value is 400 G: cap 800 G", () => {
    expect(claim([{ type: "potion" }], [damage("potion", 100)])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it("T52 moonstone insurance value is 250 G: cap 500 G", () => {
    expect(claim([{ type: "moonstone" }], [damage("moonstone", 100)])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("T43 claim refers to the policy of the quote at the given step index", () => {
    const result = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote" as const, items: [{ type: "sword" }] },
        { op: "quote" as const, items: [{ type: "amulet" }] },
        { op: "claim" as const, policy: 1, incident: { cause: "fire", damages: [damage("amulet", 200)] } },
      ],
    });
    expect(result.results[2]).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("T44 throws RangeError when the damaged item is not part of the policy", () => {
    expect(() => claim([{ type: "sword" }], [damage("amulet", 200)])).toThrow(RangeError);
  });
  it("T45 throws RangeError when the damage entry has an unknown item type", () => {
    expect(() => claim([{ type: "sword" }], [damage("broomstick", 200)])).toThrow(RangeError);
  });
  it("T46 throws RangeError when a damage amount is negative", () => {
    expect(() => claim([{ type: "sword" }], [damage("sword", -200)])).toThrow(RangeError);
  });
  it("T47 CLI reads the schema example from stdin and writes results to stdout", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("T48 CLI exits non-zero with stderr and no stdout on an unknown item type", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("unknown item type: broomstick");
    expect(stdout).toBe("");
  });
  it("T49 CLI writes no partial results when a later claim is invalid", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
      ],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("must not be negative");
    expect(stdout).toBe("");
  });
});
