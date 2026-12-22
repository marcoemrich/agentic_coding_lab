import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Damage, type Item, type Step } from "./office.js";

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];
}

function components(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function scenario(steps: Step[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps }).results;
}

function claimStep(damages: Damage[] = [], policy = 0): Step {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

function claim(items: Item[], damages: Damage[] = []) {
  return scenario([{ op: "quote", items }, claimStep(damages)])[1];
}

function cli(steps: Step[], yearsWithMHPCO = 0) {
  const result = spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: "utf8",
  });
  expect(result.error).toBeUndefined();
  expect(result.signal).toBeNull();
  return result;
}

function expectCliRejection(steps: Step[]) {
  const result = cli(steps);
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
}

describe("MHPCO claim office", () => {
  it("01 empty item list costs 5 G", () => {
    expect(quote([])).toEqual({ premium: 5 });
  });
  it("02 plain sword costs 115 G including first insurance and fee", () => {
    expect(quote([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("03 plain amulet costs 71 G", () => {
    expect(quote([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("04 plain staff costs 93 G", () => {
    expect(quote([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("05 plain potion costs 49 G", () => {
    expect(quote([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("06 one rune costs 33 G", () => {
    expect(quote([{ type: "rune" }])).toEqual({ premium: 33 });
  });
  it("07 one moonstone costs 33 G", () => {
    expect(quote([{ type: "moonstone" }])).toEqual({ premium: 33 });
  });
  it("08 two runes have base 50 G and premium 60 G", () => {
    expect(quote(components("rune", 2))).toEqual({ premium: 60 });
  });
  it("09 exactly three runes have base 60 G and premium 71 G", () => {
    expect(quote(components("rune", 3))).toEqual({ premium: 71 });
  });
  it("10 four runes have base 100 G and premium 115 G", () => {
    expect(quote(components("rune", 4))).toEqual({ premium: 115 });
  });
  it("11 seven runes have base 175 G and round 197.5 G to 198 G", () => {
    expect(quote(components("rune", 7))).toEqual({ premium: 198 });
  });
  it("12 two runes and one moonstone have base 75 G and premium 88 G", () => {
    expect(quote([...components("rune", 2), { type: "moonstone" }])).toEqual({ premium: 88 });
  });
  it("13 three runes and three moonstones have base 120 G and premium 137 G", () => {
    expect(quote([...components("rune", 3), ...components("moonstone", 3)])).toEqual({ premium: 137 });
  });
  it("14 newcomer cursed sword costs 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
  });
  it("15 cursed sword and plain amulet cost 231 G with item-scoped curse", () => {
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
  });
  it("16 exactly two customer years give sword premium 95 G", () => {
    expect(quote([{ type: "sword" }], 2)).toEqual({ premium: 95 });
  });
  it("17 enchantment five sword costs 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
  });
  it("18 cursed enchantment five sword stacks surcharges for 195 G", () => {
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
  });
  it("19 enchantment four sword costs 115 G without enchantment surcharge", () => {
    expect(quote([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
  });
  it("20 cursed enchantment four sword costs 165 G", () => {
    expect(quote([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
  });
  it("21 second quote for three-year customer cursed enchantment seven sword costs 160 G", () => {
    expect(scenario([
      { op: "quote", items: [] },
      { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
    ], 3)).toEqual([{ premium: 5 }, { premium: 160 }]);
  });
  it("22 second quote for newcomer plain sword costs 100 G and still adds first insurance", () => {
    expect(scenario([
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "sword" }] },
    ])).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("23 two cursed runes retain fractional surcharges until premium 85 G", () => {
    expect(quote([{ type: "rune", cursed: true }, { type: "rune", cursed: true }])).toEqual({ premium: 85 });
  });
  it("24 sword policy has cap 2000 G", () => {
    expect(claim([{ type: "sword" }])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("25 amulet policy has cap 1200 G", () => {
    expect(claim([{ type: "amulet" }])).toEqual({ payout: 0, remainingCap: 1200 });
  });
  it("26 staff policy has cap 1600 G", () => {
    expect(claim([{ type: "staff" }])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it("27 potion policy has cap 800 G", () => {
    expect(claim([{ type: "potion" }])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it("28 rune policy has cap 500 G", () => {
    expect(claim([{ type: "rune" }])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("29 moonstone policy has cap 500 G", () => {
    expect(claim([{ type: "moonstone" }])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("30 sword and amulet policy has cap 3200 G", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }])).toEqual({ payout: 0, remainingCap: 3200 });
  });
  it("31 cursed sword premium 165 G does not change cap 2000 G", () => {
    expect(scenario([{ op: "quote", items: [{ type: "sword", cursed: true }] }, claimStep()]))
      .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
  });
  it("32 sword and block of three runes have insurance sum 1750 G and cap 3500 G", () => {
    expect(scenario([
      { op: "quote", items: [{ type: "sword" }, ...components("rune", 3)] }, claimStep(),
    ])).toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
  });
  it("33 two swords have insurance sum 2000 G and cap 4000 G", () => {
    expect(claim([{ type: "sword" }, { type: "sword" }])).toEqual({ payout: 0, remainingCap: 4000 });
  });
  it("34 regular steel enchantment three sword damage 500 G pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("35 rune damage 200 G pays 100 G without special clauses", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it("36 dragon sword enchantment eight damage 1000 G pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("37 dragon sword enchantment nine damage 1000 G pays 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("38 dragon sword enchantment five damage 800 G pays 700 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]))
      .toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("39 steel sword enchantment nine damage 1000 G pays 400 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("40 sword damage 500 G and amulet damage 300 G pay 600 G with separate deductibles", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("41 two sword damage entries each 500 G pay 800 G with separate deductibles", () => {
    expect(claim([{ type: "sword" }, { type: "sword" }], [
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 },
    ])).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("42 successive sword claims pay 1400 G then 600 G then 0 G as cap exhausts", () => {
    const damage = [{ itemType: "sword", amount: 1500 }];
    expect(scenario([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep(damage), claimStep(damage), claimStep(damage),
    ])).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it("43 high-enchantment damage 901 G rounds payout 350.5 G down to 350 G", () => {
    expect(claim([{ type: "sword", enchantment: 9 }], [{ itemType: "sword", amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("44 two high-enchantment damages 901 G retain fractions until total payout 701 G", () => {
    expect(claim([{ type: "sword", enchantment: 9 }, { type: "sword", enchantment: 9 }], [
      { itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 },
    ])).toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("45 damage below deductible pays 0 G without increasing cap (nonnegative payout reading)", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
    expect(claim([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 50 }, { itemType: "amulet", amount: 200 },
    ])).toEqual({ payout: 100, remainingCap: 3100 });
  });
  it("46 CLI schema example returns premium 59 G payout 100 G and remaining cap 1100 G", () => {
    const result = cli([
      { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ], 5);
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("47 quote after a claim uses quote history and policy reference is actual step index", () => {
    expect(scenario([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep([{ itemType: "sword", amount: 500 }]),
      { op: "quote", items: [{ type: "amulet" }] },
      claimStep([{ itemType: "amulet", amount: 200 }], 2),
      claimStep([{ itemType: "sword", amount: 200 }]),
    ])).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
      { payout: 100, remainingCap: 1100 }, { payout: 100, remainingCap: 1500 },
    ]);
  });
  it("48 CLI unknown quote type rejects with nonzero status stderr and no stdout results", () => {
    expectCliRejection([
      { op: "quote", items: [{ type: "sword" }] },
      { op: "quote", items: [{ type: "broomstick" }] },
    ]);
  });
  it("49 CLI uninsured amulet damage rejects with nonzero status and stderr", () => {
    expectCliRejection([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep([{ itemType: "amulet", amount: 200 }]),
    ]);
  });
  it("50 CLI unknown damage type rejects with nonzero status and stderr", () => {
    expectCliRejection([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep([{ itemType: "broomstick", amount: 200 }]),
    ]);
  });
  it("51 CLI negative damage -200 G rejects with nonzero status and stderr", () => {
    expectCliRejection([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep([{ itemType: "sword", amount: -200 }]),
    ]);
  });
  it("52 CLI excess sword damage entries reject the whole claim with nonzero status and stderr", () => {
    expectCliRejection([
      { op: "quote", items: [{ type: "sword" }] },
      claimStep([{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 }]),
    ]);
  });
  it("53 enchantment five sword and plain amulet cost 211 G with item-scoped enchantment surcharge", () => {
    expect(quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }])).toEqual({ premium: 211 });
  });
});
