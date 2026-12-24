import { describe, expect, it } from "vitest";
import { processScenario } from "./office.js";

const quote = (...items: object[]) => ({ op: "quote", items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: "claim",
  policy,
  incident: {
    cause: "fire",
    damages: damages.map(([itemType, amount]) => ({ itemType, amount })),
  },
});
const run = (years: number, ...steps: object[]) =>
  processScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
const premium = (years: number, ...items: object[]) => run(years, quote(...items))[0];
const times = (count: number, type: string) => Array.from({ length: count }, () => ({ type }));

describe("quote", () => {
  it.each([
    ["sword", 115],
    ["amulet", 71],
    ["staff", 93],
    ["potion", 49],
    ["rune", 33], // 27.5 rounded up + 5
    ["moonstone", 33],
  ])("prices a single %s", (type, expected) => {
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
    ["a block of each type", [...times(3, "rune"), ...times(3, "moonstone")], 137],
    ["three swords", times(3, "sword"), 335],
  ])("applies the block price correctly to %s", (_name, items, expected) => {
    expect(premium(0, ...items)).toEqual({ premium: expected });
  });

  it.each([
    ["cursed", { cursed: true }, 165],
    ["not cursed", { cursed: false }, 115],
    ["enchantment 4", { enchantment: 4 }, 115],
    ["enchantment 5", { enchantment: 5 }, 145],
    ["cursed and enchanted", { cursed: true, enchantment: 5 }, 195],
  ])("applies item surcharges: %s", (_name, properties, expected) => {
    expect(premium(0, { type: "sword", ...properties })).toEqual({ premium: expected });
  });

  it("surcharges only the affected item", () => {
    expect(premium(0, { type: "sword" }, { type: "potion", cursed: true })).toEqual({
      premium: 179,
    });
  });

  it("surcharges a component in a block on its individual base premium", () => {
    // 60 + 6 + 12.5 = 78.5 -> 79, + 5
    expect(premium(0, { type: "rune", cursed: true }, ...times(2, "rune"))).toEqual({
      premium: 84,
    });
  });

  it("grants the loyalty discount from two years on", () => {
    expect(premium(1, { type: "sword" })).toEqual({ premium: 115 });
    expect(premium(2, { type: "sword" })).toEqual({ premium: 95 });
  });

  it("discounts every quote after the first, without compounding", () => {
    const sword = quote({ type: "sword", cursed: true });
    expect(run(0, sword, sword, sword)).toEqual([
      { premium: 165 },
      { premium: 150 },
      { premium: 150 },
    ]);
    expect(run(3, sword, sword)).toEqual([{ premium: 145 }, { premium: 130 }]);
  });
});

describe("claim", () => {
  const settle = (item: object, amount: number) =>
    run(0, quote({ type: "sword", ...item }), claim(0, ["sword", amount]))[1];

  it.each([
    ["ordinary item", {}, 500, 400],
    ["enchantment 7", { enchantment: 7 }, 500, 400],
    ["enchantment 8", { enchantment: 8 }, 500, 150],
    ["dragon material", { material: "dragon" }, 500, 400],
    ["dragon and enchantment 8", { material: "dragon", enchantment: 8 }, 500, 150],
    ["a fractional amount, rounded down", { enchantment: 8 }, 501, 150],
    ["damage below the deductible", {}, 50, 0],
  ])("reimburses %s", (_name, item, amount, payout) => {
    expect(settle(item, amount)).toEqual({ payout, remainingCap: 2000 - payout });
  });

  it("subtracts the deductible per damage and never lets one damage reduce another", () => {
    expect(
      run(0, quote(...times(2, "sword")), claim(0, ["sword", 500], ["sword", 20]))[1],
    ).toEqual({ payout: 400, remainingCap: 3600 });
  });

  it("rounds only the sum of the reimbursements", () => {
    const staff = { type: "staff", enchantment: 9 };
    expect(run(0, quote(staff, staff), claim(0, ["staff", 301], ["staff", 301]))[1]).toEqual({
      payout: 101,
      remainingCap: 3099,
    });
  });

  it("assigns damages to items of the same type in quote order", () => {
    const items = quote({ type: "sword", enchantment: 8 }, { type: "sword" });
    expect(run(0, items, claim(0, ["sword", 500], ["sword", 1000]))[1]).toEqual({
      payout: 1050,
      remainingCap: 2950,
    });
  });

  it("exhausts the cap across claims, separately for each policy", () => {
    expect(
      run(
        0,
        quote({ type: "potion" }),
        quote({ type: "potion" }),
        claim(0, ["potion", 700]),
        claim(0, ["potion", 700]),
        claim(0, ["potion", 700]),
        claim(1, ["potion", 200]),
      ).slice(2),
    ).toEqual([
      { payout: 600, remainingCap: 200 },
      { payout: 200, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 100, remainingCap: 700 },
    ]);
  });

  it("does not let the block price affect the cap", () => {
    expect(run(0, quote(...times(3, "rune")), claim(0))[1]).toEqual({
      payout: 0,
      remainingCap: 1500,
    });
  });
});

describe("invalid input", () => {
  const sword = quote({ type: "sword" });

  it.each<[string, object[], RegExp]>([
    ["unknown quoted type", [quote({ type: "broom" })], /unknown item type/],
    ["inherited property name as type", [quote({ type: "toString" })], /unknown item type/],
    ["unknown damaged type", [sword, claim(0, ["broom", 1])], /unknown item type/],
    ["uncovered type", [sword, claim(0, ["staff", 1])], /more damages/],
    ["too many damages", [sword, claim(0, ["sword", 1], ["sword", 1])], /more damages/],
    ["negative damage", [sword, claim(0, ["sword", -1])], /negative/],
    ["missing policy", [sword, claim(7, ["sword", 1])], /not an earlier quote/],
    ["policy that is a claim", [sword, claim(0), claim(1)], /not an earlier quote/],
    ["policy quoted later", [claim(1), sword], /not an earlier quote/],
    ["unknown op", [{ op: "refund" }], /op must be/],
    ["string amount", [sword, claim(0, ["sword", "5" as never])], /integer/],
  ])("rejects %s", (_name, steps, message) => {
    expect(() => run(0, ...steps)).toThrow(message);
  });
});
