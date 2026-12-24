import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";

const quote = (...items: object[]) => ({ op: "quote", items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: "claim",
  policy,
  incident: { cause: "fire", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const run = (years: number, ...steps: object[]) =>
  processScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const premium = (years: number, ...items: object[]) => run(years, quote(...items))[0];
const times = (n: number, type: string) => Array.from({ length: n }, () => ({ type }));

describe("quote", () => {
  it.each([
    ["sword", 115],
    ["amulet", 71],
    ["staff", 93],
    ["potion", 49],
    ["rune", 33],
    ["moonstone", 33],
  ])("charges %s base + 10%% + fee, rounded up", (type, expected) => {
    expect(premium(0, { type })).toEqual({ premium: expected });
  });

  it("charges only the fee for an empty quote", () => {
    expect(premium(5)).toEqual({ premium: 5 });
  });

  it.each([
    ["two runes", times(2, "rune"), 60],
    ["three runes", times(3, "rune"), 71],
    ["four runes", times(4, "rune"), 115],
    ["six runes", times(6, "rune"), 170],
    ["mixed components", [...times(2, "rune"), ...times(1, "moonstone")], 88],
    ["one block of each", [...times(3, "rune"), ...times(3, "moonstone")], 137],
    ["three swords", times(3, "sword"), 335],
  ])("prices %s", (_name, items, expected) => {
    expect(premium(0, ...items)).toEqual({ premium: expected });
  });

  it.each([
    [{ cursed: true }, 165],
    [{ cursed: false }, 115],
    [{ enchantment: 4 }, 115],
    [{ enchantment: 5 }, 145],
    [{ enchantment: 5, cursed: true }, 195],
  ])("applies item surcharges for %o", (properties, expected) => {
    expect(premium(0, { type: "sword", ...properties })).toEqual({ premium: expected });
  });

  it("surcharges only the affected item", () => {
    expect(premium(0, { type: "sword" }, { type: "potion", cursed: true })).toEqual({
      premium: 179,
    });
  });

  it("surcharges a component in a block on its individual base premium", () => {
    expect(premium(0, { type: "rune", cursed: true }, ...times(2, "rune"))).toEqual({
      premium: 84, // 60 + 6 + 12.5 + 5
    });
  });

  it("grants the loyalty discount from 2 years", () => {
    expect(premium(1, { type: "sword" })).toEqual({ premium: 115 });
    expect(premium(2, { type: "sword" })).toEqual({ premium: 95 });
  });

  it("discounts every follow-up quote without compounding", () => {
    const sword = quote({ type: "sword", cursed: true });
    expect(run(2, sword, sword, sword)).toEqual([
      { premium: 145 },
      { premium: 130 },
      { premium: 130 },
    ]);
  });
});

describe("claim", () => {
  it.each([
    [{}, 400],
    [{ enchantment: 7 }, 400],
    [{ enchantment: 8 }, 150],
    [{ material: "dragon" }, 400],
    [{ material: "dragon", enchantment: 8 }, 150],
  ])("reimburses 500 G damage to a sword with %o", (properties, payout) => {
    expect(run(0, quote({ type: "sword", ...properties }), claim(0, ["sword", 500]))[1]).toEqual({
      payout,
      remainingCap: 2000 - payout,
    });
  });

  it("applies the deductible per damage and never goes below zero", () => {
    const steps = [quote(...times(2, "sword")), claim(0, ["sword", 300], ["sword", 40])];
    expect(run(0, ...steps)[1]).toEqual({ payout: 200, remainingCap: 3800 });
  });

  it("rounds only the final payout, downwards", () => {
    const enchanted = { type: "sword", enchantment: 8 };
    const policy = quote(enchanted, enchanted);
    expect(
      run(0, policy, claim(0, ["sword", 301]), claim(0, ["sword", 301], ["sword", 301])).slice(1),
    ).toEqual([
      { payout: 50, remainingCap: 3950 },
      { payout: 101, remainingCap: 3849 },
    ]);
  });

  it("matches damages to items of the same type in order", () => {
    const steps = [
      quote({ type: "sword", enchantment: 8 }, { type: "sword" }),
      claim(0, ["sword", 400], ["sword", 1000]),
    ];
    expect(run(0, ...steps)[1]).toEqual({ payout: 1000, remainingCap: 3000 });
  });

  it("exhausts the cap across claims, separately per policy", () => {
    const steps = [
      quote({ type: "potion" }),
      quote(...times(3, "rune")),
      claim(0, ["potion", 700]),
      claim(0, ["potion", 700]),
      claim(0, ["potion", 700]),
      claim(1, ["rune", 5000]),
    ];
    expect(run(0, ...steps).slice(2)).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 1500, remainingCap: 0 },
    ]);
  });
});

describe("invalid input", () => {
  const sword = quote({ type: "sword" });
  it.each([
    ["unknown item type", [quote({ type: "wand" })]],
    ["inherited property name as type", [quote({ type: "toString" })]],
    ["unknown damage type", [sword, claim(0, ["wand", 200])]],
    ["uncovered damage type", [sword, claim(0, ["amulet", 200])]],
    ["too many damages", [sword, claim(0, ["sword", 200], ["sword", 200])]],
    ["negative amount", [sword, claim(0, ["sword", -1])]],
    ["claim on a later quote", [claim(1, ["sword", 200]), sword]],
    ["claim on a claim step", [sword, claim(0), claim(1)]],
    ["unknown op", [{ op: "cancel" }]],
  ])("rejects %s", (_name, steps) => {
    expect(() => run(0, ...steps)).toThrow();
  });

  it("rejects a malformed document", () => {
    expect(() => processScenario({})).toThrow("customer must be an object");
  });
});
