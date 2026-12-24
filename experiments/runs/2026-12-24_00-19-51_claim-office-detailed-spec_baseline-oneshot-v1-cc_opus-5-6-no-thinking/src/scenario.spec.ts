import { describe, expect, it } from "vitest";
import { parseScenario } from "./input.js";
import { runScenario } from "./scenario.js";

const run = (yearsWithMHPCO: number, ...steps: unknown[]) =>
  runScenario(parseScenario({ customer: { yearsWithMHPCO }, steps }));
const quote = (...items: unknown[]) => ({ op: "quote", items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: "claim",
  policy,
  incident: { cause: "fire", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const of = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));
const sword = { type: "sword" };

describe("premium", () => {
  it.each([
    ["empty quote", 0, [], 5],
    ["sword", 0, [sword], 115],
    ["amulet", 0, [{ type: "amulet" }], 71],
    ["staff", 0, [{ type: "staff" }], 93],
    ["potion", 0, [{ type: "potion" }], 49],
    ["single component, rounded up", 0, of("rune", 1), 33],
    ["two components", 0, of("rune", 2), 60],
    ["block of three", 0, of("rune", 3), 71],
    ["four components", 0, of("rune", 4), 115],
    ["six components are not two blocks", 0, of("rune", 6), 170],
    ["mixed components are not alike", 0, [...of("rune", 2), ...of("moonstone", 1)], 88],
    ["one block per type", 0, [...of("rune", 3), ...of("moonstone", 3)], 137],
    ["three main items are no block", 0, of("sword", 3), 335],
    ["cursed", 0, [{ type: "sword", cursed: true }], 165],
    ["enchantment 4", 0, [{ type: "sword", enchantment: 4 }], 115],
    ["enchantment 5", 0, [{ type: "sword", enchantment: 5 }], 145],
    ["cursed and enchanted", 0, [{ type: "sword", enchantment: 5, cursed: true }], 195],
    ["surcharge only on the affected item", 0, [{ type: "sword", cursed: true }, { type: "amulet" }], 231],
    ["surcharge on a block component uses its own base", 0, [{ type: "rune", cursed: true }, ...of("rune", 2)], 84],
    ["one year is not loyal", 1, [sword], 115],
    ["two years are loyal", 2, [sword], 95],
    ["modifiers ignore item surcharges", 2, [{ type: "sword", cursed: true }], 145],
  ])("%s", (_name, years, items, premium) => {
    expect(run(years, quote(...items))).toEqual([{ premium }]);
  });

  it("discounts every quote after the first, claims not counting", () => {
    expect(run(5, quote(sword), claim(0), quote(sword), quote(sword))).toEqual([
      { premium: 95 },
      { payout: 0, remainingCap: 2000 },
      { premium: 80 },
      { premium: 80 },
    ]);
  });
});

describe("claim", () => {
  it.each([
    ["plain item", sword, 500, 400],
    ["enchantment 7", { ...sword, enchantment: 7 }, 500, 400],
    ["enchantment 8, rounded down", { ...sword, enchantment: 8 }, 501, 150],
    ["dragon", { ...sword, material: "dragon" }, 500, 400],
    ["dragon with enchantment 8", { ...sword, material: "dragon", enchantment: 8 }, 500, 150],
    ["below the deductible", sword, 50, 0],
  ])("%s", (_name, item, amount, payout) => {
    expect(run(0, quote(item), claim(0, ["sword", amount]))[1]).toEqual({
      payout,
      remainingCap: 2000 - payout,
    });
  });

  it("subtracts the deductible per damage", () => {
    expect(run(0, quote(sword, sword), claim(0, ["sword", 500], ["sword", 300]))[1]).toEqual({
      payout: 600,
      remainingCap: 3400,
    });
  });

  it("does not offset a damage below the deductible against others", () => {
    expect(run(0, quote(sword, sword), claim(0, ["sword", 500], ["sword", 0]))[1]).toMatchObject({ payout: 400 });
  });

  it("rounds only the sum", () => {
    const item = { ...sword, enchantment: 8 };
    expect(run(0, quote(item, item), claim(0, ["sword", 301], ["sword", 301]))[1]).toMatchObject({ payout: 101 });
  });

  it("assigns damages to items of the same type in quote order", () => {
    const steps = [quote({ ...sword, enchantment: 8 }, sword), claim(0, ["sword", 1000], ["sword", 400])];
    expect(run(0, ...steps)[1]).toMatchObject({ payout: 700 });
  });

  it("exhausts the cap across claims, separately per policy", () => {
    const big = (policy: number) => claim(policy, ["sword", 1600]);
    expect(run(0, quote(sword), quote(sword), big(0), big(0), big(0), big(1)).slice(2)).toEqual([
      { payout: 1500, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 1500, remainingCap: 500 },
    ]);
  });

  it("uses full insurance values for blocks", () => {
    expect(run(0, quote(...of("rune", 3)), claim(0))[1]).toEqual({ payout: 0, remainingCap: 1500 });
  });
});

describe("invalid input", () => {
  it.each([
    ["unknown quoted type", [quote({ type: "broom" })]],
    ["inherited property name as type", [quote({ type: "toString" })]],
    ["unknown damaged type", [quote(sword), claim(0, ["broom", 200])]],
    ["type not covered", [quote(sword), claim(0, ["amulet", 200])]],
    ["too many damages", [quote(sword), claim(0, ["sword", 200], ["sword", 200])]],
    ["negative amount", [quote(sword), claim(0, ["sword", -1])]],
    ["missing policy", [quote(sword), claim(1)]],
    ["policy of a later quote", [claim(1), quote(sword)]],
    ["unknown operation", [{ op: "refund" }]],
    ["ill-typed enchantment", [quote({ ...sword, enchantment: "9" })]],
  ])("%s", (_name, steps) => {
    expect(() => run(0, ...steps)).toThrow();
  });
});
