import { describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { Item } from "./catalog";
import { createPolicy, settleClaim } from "./policy";
import { quotePremium } from "./premium";
import { runScenario } from "./scenario";

const sword: Item = { type: "sword" };
const rune: Item = { type: "rune" };
const newcomer = { yearsWithMHPCO: 0, previousContracts: 0 };
const times = (n: number, item: Item): Item[] => Array.from({ length: n }, () => item);
const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe("quotePremium", () => {
  it.each([
    ["sword", 115],
    ["amulet", 71],
    ["staff", 93],
    ["potion", 49],
    ["rune", 33], // 27.5 rounds up
    ["moonstone", 33],
  ])("prices a first %s", (type, expected) => {
    expect(quotePremium([{ type }], newcomer)).toBe(expected);
  });

  it.each([
    [2, 60],
    [3, 71],
    [4, 99],
    [6, 137],
  ])("prices %i alike components", (count, expected) => {
    expect(quotePremium(times(count, rune), newcomer)).toBe(expected);
  });

  it("does not form a block from unlike components", () => {
    const items = [rune, rune, { type: "moonstone" }];
    expect(quotePremium(items, newcomer)).toBe(88);
  });

  it("adds item surcharges from their thresholds", () => {
    expect(quotePremium([{ ...sword, cursed: true }], newcomer)).toBe(170);
    expect(quotePremium([{ ...sword, enchantment: 4 }], newcomer)).toBe(115);
    expect(quotePremium([{ ...sword, enchantment: 5 }], newcomer)).toBe(148);
  });

  it("applies loyalty and follow-up discounts", () => {
    expect(quotePremium([sword], { yearsWithMHPCO: 2, previousContracts: 0 })).toBe(95);
    expect(quotePremium([sword], { yearsWithMHPCO: 2, previousContracts: 1 })).toBe(70);
  });

  it("rejects unknown item types", () => {
    expect(() => quotePremium([{ type: "broom" }], newcomer)).toThrow("broom");
  });
});

describe("settleClaim", () => {
  it("deducts once per event", () => {
    const policy = createPolicy([sword, { type: "amulet" }]);
    const result = settleClaim(policy, [damage("sword", 200), damage("amulet", 100)]);
    expect(result).toEqual({ payout: 200, remainingCap: 3000 });
  });

  it("halves highly enchanted items, rounding down, even if dragon-made", () => {
    const policy = createPolicy([{ ...sword, enchantment: 8, material: "dragon" }]);
    expect(settleClaim(policy, [damage("sword", 501)]).payout).toBe(150);
  });

  it("never pays a negative amount or more than the cap", () => {
    const policy = createPolicy([sword]);
    expect(settleClaim(policy, [damage("sword", 50)]).payout).toBe(0);
    expect(settleClaim(policy, [damage("sword", 5000)])).toEqual({ payout: 2000, remainingCap: 0 });
    expect(settleClaim(policy, [damage("sword", 500)]).payout).toBe(0);
  });

  it("rejects damage to more items than are insured", () => {
    const policy = createPolicy([sword]);
    expect(() => settleClaim(policy, [damage("sword", 1), damage("sword", 1)])).toThrow();
  });
});

describe("runScenario", () => {
  it("links claims to the quote step and counts earlier contracts", () => {
    const quote = { op: "quote" as const, items: [sword] };
    const claim = { op: "claim" as const, policy: 2, incident: { cause: "fire", damages: [damage("sword", 300)] } };
    const { results } = runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [quote, quote, quote, claim] });
    expect(results).toEqual([{ premium: 115 }, { premium: 90 }, { premium: 90 }, { payout: 200, remainingCap: 1800 }]);
  });
});

describe("claim-office executable", () => {
  it("reads stdin and writes stdout", () => {
    const input = JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [sword] }] });
    const output = execFileSync("./claim-office", { input, encoding: "utf8" });
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 115 }] });
  });

  it("fails with a message on bad input", () => {
    const run = spawnSync("./claim-office", { input: "nope", encoding: "utf8" });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain("claim-office:");
  });
});
