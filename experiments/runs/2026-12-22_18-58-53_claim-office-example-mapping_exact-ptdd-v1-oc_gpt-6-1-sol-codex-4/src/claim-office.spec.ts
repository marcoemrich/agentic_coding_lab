import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
type Damage = { itemType: string; amount: number };
type Step = { op: "quote"; items: Item[] } | {
  op: "claim"; policy: number; incident: { cause: string; damages: Damage[] };
};

function run(steps: Step[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: "utf8",
  });
}

function results(steps: Step[], yearsWithMHPCO = 0) {
  const output = run(steps, yearsWithMHPCO);
  expect(output.stderr).toBe("");
  expect(output.status).toBe(0);
  return JSON.parse(output.stdout).results;
}

function quote(items: Item[]): Step { return { op: "quote", items }; }
function copies(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}
function claim(damages: Damage[], policy = 0): Step {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

function rejected(steps: Step[]) {
  const output = run(steps);
  expect(output.status).not.toBe(0);
  expect(output.stderr.trim().length).toBeGreaterThan(0);
  expect(output.stdout).toBe("");
}

describe("MHPCO claim office", () => {
  it("01 empty items cost only the 5 G processing fee", () => {
    expect(results([quote([])])).toEqual([{ premium: 5 }]);
  });
  it("02 sword base 100 plus first insurance costs 115 G", () => {
    expect(results([quote([{ type: "sword" }])])).toEqual([{ premium: 115 }]);
  });
  it("03 amulet base 60 plus first insurance costs 71 G", () => {
    expect(results([quote([{ type: "amulet" }])])).toEqual([{ premium: 71 }]);
  });
  it("04 staff base 80 plus first insurance costs 93 G", () => {
    expect(results([quote([{ type: "staff" }])])).toEqual([{ premium: 93 }]);
  });
  it("05 potion base 40 plus first insurance costs 49 G", () => {
    expect(results([quote([{ type: "potion" }])])).toEqual([{ premium: 49 }]);
  });
  it("06 rune base 25 plus first insurance rounds to 33 G", () => {
    expect(results([quote([{ type: "rune" }])])).toEqual([{ premium: 33 }]);
  });
  it("07 moonstone base 25 plus first insurance rounds to 33 G", () => {
    expect(results([quote([{ type: "moonstone" }])])).toEqual([{ premium: 33 }]);
  });
  it("08 two runes have base 50 and premium 60 G", () => {
    expect(results([quote(copies("rune", 2))])).toEqual([{ premium: 60 }]);
  });
  it("09 exactly three runes have block base 60 and premium 71 G", () => {
    expect(results([quote(copies("rune", 3))])).toEqual([{ premium: 71 }]);
  });
  it("10 four runes have base 100 and premium 115 G, no block", () => {
    expect(results([quote(copies("rune", 4))])).toEqual([{ premium: 115 }]);
  });
  it("11 seven runes have base 175 and premium 198 G, no repeated blocks", () => {
    expect(results([quote(copies("rune", 7))])).toEqual([{ premium: 198 }]);
  });
  it("12 two runes and one moonstone have base 75 and premium 88 G", () => {
    expect(results([quote([...copies("rune", 2), { type: "moonstone" }])]))
      .toEqual([{ premium: 88 }]);
  });
  it("13 three runes and three moonstones have base 120 and premium 137 G", () => {
    expect(results([quote([...copies("rune", 3), ...copies("moonstone", 3)])]))
      .toEqual([{ premium: 137 }]);
  });
  it("14 cursed sword and plain amulet add only 50 G curse, premium 231 G", () => {
    expect(results([quote([{ type: "sword", cursed: true }, { type: "amulet" }])]))
      .toEqual([{ premium: 231 }]);
  });
  it("15 cursed enchantment-5 sword adds both 50 and 30 G, premium 195 G", () => {
    expect(results([quote([{ type: "sword", cursed: true, enchantment: 5 }])]))
      .toEqual([{ premium: 195 }]);
  });
  it("16 enchantment-4 sword has no enchantment surcharge, premium 115 G", () => {
    expect(results([quote([{ type: "sword", enchantment: 4, cursed: false }])]))
      .toEqual([{ premium: 115 }]);
  });
  it("17 cursed enchantment-4 sword costs 165 G", () => {
    expect(results([quote([{ type: "sword", material: "steel", enchantment: 4, cursed: true }])]))
      .toEqual([{ premium: 165 }]);
  });
  it("18 exactly two customer years give loyalty, sword premium 95 G", () => {
    expect(results([quote([{ type: "sword" }])], 2)).toEqual([{ premium: 95 }]);
  });
  it("19 one customer year gives no loyalty, sword premium 115 G", () => {
    expect(results([quote([{ type: "sword" }])], 1)).toEqual([{ premium: 115 }]);
  });
  it("20 second quote for three-year customer and new cursed enchantment-7 sword costs 160 G", () => {
    expect(results([
      quote([{ type: "sword" }]),
      quote([{ type: "sword", material: "steel", enchantment: 7, cursed: true }]),
    ], 3)).toEqual([{ premium: 95 }, { premium: 160 }]);
  });
  it("21 cursed rune fractions 12.5 and 2.5 remain unrounded, final premium 45 G", () => {
    expect(results([quote([{ type: "rune", cursed: true }])])).toEqual([{ premium: 45 }]);
  });
  it("22 regular steel enchantment-3 sword damage 500 pays 400, remaining cap 1600 G", () => {
    expect(results([
      quote([{ type: "sword", material: "steel", enchantment: 3 }]),
      claim([{ itemType: "sword", amount: 500 }]),
    ])).toEqual([{ premium: 115 }, { payout: 400, remainingCap: 1600 }]);
  });
  it("23 rune damage 200 pays 100, remaining cap 400 G", () => {
    expect(results([
      quote([{ type: "rune" }]), claim([{ itemType: "rune", amount: 200 }]),
    ])).toEqual([{ premium: 33 }, { payout: 100, remainingCap: 400 }]);
  });
  it("24 moonstone damage 1000 pays its 500 G cap", () => {
    expect(results([
      quote([{ type: "moonstone" }]), claim([{ itemType: "moonstone", amount: 1000 }]),
    ])).toEqual([{ premium: 33 }, { payout: 500, remainingCap: 0 }]);
  });
  it("25 staff damage 2000 pays its 1600 G cap", () => {
    expect(results([
      quote([{ type: "staff" }]), claim([{ itemType: "staff", amount: 2000 }]),
    ])).toEqual([{ premium: 93 }, { payout: 1600, remainingCap: 0 }]);
  });
  it("26 potion damage 1000 pays its 800 G cap", () => {
    expect(results([
      quote([{ type: "potion" }]), claim([{ itemType: "potion", amount: 1000 }]),
    ])).toEqual([{ premium: 49 }, { payout: 800, remainingCap: 0 }]);
  });
  it("27 dragon sword enchantment 8 damage 1000 pays 400 G", () => {
    expect(results([
      quote([{ type: "sword", material: "dragon", enchantment: 8 }]),
      claim([{ itemType: "sword", amount: 1000 }]),
    ])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("28 dragon sword enchantment 9 damage 1000 pays 400 G", () => {
    expect(results([
      quote([{ type: "sword", material: "dragon", enchantment: 9 }]),
      claim([{ itemType: "sword", amount: 1000 }]),
    ])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("29 dragon sword enchantment 5 damage 800 pays 700 G", () => {
    expect(results([
      quote([{ type: "sword", material: "dragon", enchantment: 5 }]),
      claim([{ itemType: "sword", amount: 800 }]),
    ])[1]).toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("30 steel sword enchantment 9 damage 1000 pays 400 G", () => {
    expect(results([
      quote([{ type: "sword", material: "steel", enchantment: 9 }]),
      claim([{ itemType: "sword", amount: 1000 }]),
    ])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("31 sword damage 500 and amulet damage 300 pay 600 G with per-item deductibles", () => {
    expect(results([
      quote([{ type: "sword" }, { type: "amulet" }]),
      claim([{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }]),
    ])).toEqual([{ premium: 181 }, { payout: 600, remainingCap: 2600 }]);
  });
  it("32 two swords insure 2000 G and cap at 4000 G; each damage has a deductible", () => {
    expect(results([
      quote(copies("sword", 2)),
      claim([{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }]),
    ])).toEqual([{ premium: 225 }, { payout: 600, remainingCap: 3400 }]);
  });
  it("33 excess same-type damages reject whole scenario: nonzero exit, stderr, no stdout", () => {
    rejected([
      quote([{ type: "sword" }]),
      claim([{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }]),
    ]);
  });
  it("34 sword and amulet insure 1600 G and cap at 3200 G", () => {
    expect(results([
      quote([{ type: "sword" }, { type: "amulet" }]),
      claim([{ itemType: "sword", amount: 5000 }]),
    ])[1]).toEqual({ payout: 3200, remainingCap: 0 });
  });
  it("35 cursed sword premium 165 G does not raise its 2000 G cap", () => {
    expect(results([
      quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }]),
      claim([{ itemType: "sword", amount: 5000 }]),
    ])).toEqual([{ premium: 165 }, { payout: 2000, remainingCap: 0 }]);
  });
  it("36 sword and three runes insure 1750 G and cap at 3500 G despite block discount", () => {
    expect(results([
      quote([{ type: "sword" }, ...copies("rune", 3)]),
      claim([{ itemType: "sword", amount: 5000 }]),
    ])).toEqual([{ premium: 181 }, { payout: 3500, remainingCap: 0 }]);
  });
  it("37 successive sword damages 1500 pay 1400 then 600 then 0, exhausting cap", () => {
    expect(results([
      quote([{ type: "sword" }]),
      claim([{ itemType: "sword", amount: 1500 }]),
      claim([{ itemType: "sword", amount: 1500 }]),
      claim([{ itemType: "sword", amount: 1500 }]),
    ])).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it("38 high-enchantment damage 901 yields 350.5 rounded down to payout 350 G; two fractions total 701 G", () => {
    const sword = { type: "sword", enchantment: 9 };
    expect(results([
      quote([sword]), claim([{ itemType: "sword", amount: 901 }]),
    ])[1]).toEqual({ payout: 350, remainingCap: 1650 });
    expect(results([
      quote([sword, sword]),
      claim([{ itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 }]),
    ])[1]).toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("39 unknown quote type broomstick rejects: nonzero exit, stderr, no stdout", () => {
    for (const type of ["broomstick", "constructor", "__proto__"]) {
      rejected([quote([{ type }])]);
    }
  });
  it("40 uninsured amulet damage rejects: nonzero exit, stderr, no stdout", () => {
    rejected([quote([{ type: "sword" }]), claim([{ itemType: "amulet", amount: 200 }])]);
  });
  it("41 unknown damage type rejects: nonzero exit, stderr, no stdout", () => {
    rejected([quote([{ type: "sword" }]), claim([{ itemType: "broomstick", amount: 200 }])]);
  });
  it("42 negative damage -200 rejects: nonzero exit, stderr, no stdout", () => {
    rejected([
      quote([{ type: "sword" }, { type: "amulet" }]),
      claim([{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: -200 }]),
    ]);
  });
  it("43 schema example preserves result order: amulet premium 59, payout 100, remaining 1100 G", () => {
    expect(results([
      quote([{ type: "amulet", material: "silver", enchantment: 2, cursed: false }]),
      { op: "claim", policy: 0, incident: {
        cause: "fire", damages: [{ itemType: "amulet", amount: 200 }],
      } },
    ], 5)).toEqual([{ premium: 59 }, { payout: 100, remainingCap: 1100 }]);
  });
  it("44 claims reference quote step indices, not quote ordinals, with independent caps", () => {
    expect(results([
      quote([{ type: "sword" }]),
      claim([{ itemType: "sword", amount: 500 }]),
      quote([{ type: "amulet" }]),
      claim([{ itemType: "amulet", amount: 200 }], 2),
      claim([{ itemType: "sword", amount: 1500 }]),
      quote([{ type: "sword" }]),
      claim([{ itemType: "sword", amount: 500 }], 5),
    ])).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 },
      { premium: 62 }, { payout: 100, remainingCap: 1100 },
      { payout: 1400, remainingCap: 200 }, { premium: 100 },
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("45 sub-deductible damage pays 0 G and never increases remaining cap", () => {
    expect(results([
      quote(copies("sword", 2)),
      claim([{ itemType: "sword", amount: 50 }, { itemType: "sword", amount: 500 }]),
      claim([{ itemType: "sword", amount: 50 }]),
      claim([]),
    ])).toEqual([
      { premium: 225 }, { payout: 400, remainingCap: 3600 },
      { payout: 0, remainingCap: 3600 }, { payout: 0, remainingCap: 3600 },
    ]);
  });
  it("46 enchantment surcharge applies only to the enchanted sword, not plain amulet: premium 211 G", () => {
    expect(results([quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }])]))
      .toEqual([{ premium: 211 }]);
  });
});
