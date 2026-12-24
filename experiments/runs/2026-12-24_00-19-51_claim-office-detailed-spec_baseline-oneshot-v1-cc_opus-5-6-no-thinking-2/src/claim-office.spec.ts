import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";

const quote = (...items: object[]) => ({ op: "quote", items });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: "claim",
  policy,
  incident: {
    cause: "fire",
    damages: damages.map(([itemType, amount]) => ({ itemType, amount })),
  },
});
const run = (steps: object[], yearsWithMHPCO = 0) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;
const premium = (items: object[], years = 0) => run([quote(...items)], years)[0];
const many = (type: string, n: number) => Array.from({ length: n }, () => ({ type }));

describe("quote", () => {
  it.each([
    ["nothing", [], 5],
    ["sword", many("sword", 1), 115],
    ["amulet", many("amulet", 1), 71],
    ["staff", many("staff", 1), 93],
    ["potion", many("potion", 1), 49],
    ["2 runes", many("rune", 2), 60],
    ["block of 3 runes", many("rune", 3), 71],
    ["4 runes", many("rune", 4), 115],
    ["6 runes", many("rune", 6), 170],
    ["mixed components", [...many("rune", 2), ...many("moonstone", 1)], 88], // 82.5
    ["two blocks", [...many("rune", 3), ...many("moonstone", 3)], 137],
    ["3 swords (no block)", many("sword", 3), 335],
    ["cursed sword", [{ type: "sword", cursed: true }], 165],
    ["level 4", [{ type: "sword", enchantment: 4 }], 115],
    ["level 5", [{ type: "sword", enchantment: 5 }], 145],
    ["cursed and level 5", [{ type: "sword", enchantment: 5, cursed: true }], 195],
    ["surcharge on one item only", [{ type: "sword", cursed: true }, { type: "potion" }], 209],
    // 60 * 1.1 + 25 * 0.5 = 78.5
    ["cursed rune in a block", [{ type: "rune", cursed: true }, ...many("rune", 2)], 84],
  ])("%s", (_name, items, expected) => {
    expect(premium(items)).toEqual({ premium: expected });
  });

  it("grants the loyalty discount from 2 years", () => {
    expect(premium(many("sword", 1), 1)).toEqual({ premium: 115 });
    expect(premium(many("sword", 1), 2)).toEqual({ premium: 95 });
  });

  it("grants the follow-up discount on every later quote", () => {
    const steps = [quote({ type: "sword" }), quote({ type: "sword" }), quote({ type: "sword" })];
    expect(run(steps)).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
    expect(run(steps, 2)[1]).toEqual({ premium: 80 });
  });
});

describe("claim", () => {
  const payout = (items: object[], ...damages: [string, number][]) =>
    run([quote(...items), claim(0, ...damages)])[1];

  it.each([
    ["plain", { type: "sword" }, 500, 400],
    ["level 7", { type: "sword", enchantment: 7 }, 500, 400],
    ["level 8", { type: "sword", enchantment: 8 }, 500, 150],
    ["dragon", { type: "sword", material: "dragon" }, 500, 400],
    ["dragon at level 8", { type: "sword", material: "dragon", enchantment: 8 }, 500, 150],
    ["rounds down", { type: "sword", enchantment: 8 }, 501, 150],
    ["below deductible", { type: "sword" }, 50, 0],
  ])("%s", (_name, item, amount, expected) => {
    expect(payout([item], ["sword", amount])).toEqual({
      payout: expected,
      remainingCap: 2000 - expected,
    });
  });

  it("subtracts the deductible per damage and rounds only the sum", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(payout([sword, sword], ["sword", 301], ["sword", 301])).toMatchObject({ payout: 101 });
  });

  it("does not offset other damages with one below the deductible", () => {
    expect(payout(many("sword", 2), ["sword", 0], ["sword", 300])).toMatchObject({ payout: 200 });
  });

  it("matches damages to items of the same type in quote order", () => {
    const items = [{ type: "sword", enchantment: 8 }, { type: "sword" }];
    expect(payout(items, ["sword", 1000])).toMatchObject({ payout: 400 });
  });

  it("bases the cap on full insurance values of blocks", () => {
    expect(payout(many("rune", 3))).toEqual({ payout: 0, remainingCap: 1500 });
  });

  it("exhausts the cap across claims, separately per policy", () => {
    const steps = [
      quote({ type: "potion" }),
      quote({ type: "potion" }),
      claim(0, ["potion", 600]),
      claim(0, ["potion", 600]),
      claim(0, ["potion", 600]),
      claim(1, ["potion", 200]),
    ];
    expect(run(steps).slice(2)).toEqual([
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
      { payout: 100, remainingCap: 700 },
    ]);
  });
});

describe("invalid input", () => {
  const sword = quote({ type: "sword" });
  it.each([
    ["unknown item type", [quote({ type: "broom" })]],
    ["inherited property name as type", [quote({ type: "constructor" })]],
    ["unknown damage type", [sword, claim(0, ["broom", 200])]],
    ["type not covered", [sword, claim(0, ["amulet", 200])]],
    ["too many damages", [sword, claim(0, ["sword", 200], ["sword", 200])]],
    ["negative amount", [sword, claim(0, ["sword", -1])]],
    ["policy that is a claim", [sword, claim(0), claim(1)]],
    ["later policy", [claim(1), sword]],
    ["unknown op", [{ op: "refund" }]],
    ["missing items", [{ op: "quote" }]],
  ])("rejects %s", (_name, steps) => {
    expect(() => run(steps)).toThrow();
  });
});
