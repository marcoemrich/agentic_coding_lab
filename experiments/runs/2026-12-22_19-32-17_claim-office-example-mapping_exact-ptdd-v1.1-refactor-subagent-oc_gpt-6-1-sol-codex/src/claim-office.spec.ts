import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
type Damage = { itemType: string; amount: number };
const quote = (items: Item[]) => ({ op: "quote", items });
const claim = (damages: Damage[], policy = 0) => ({
  op: "claim", policy, incident: { cause: "dragon attack", damages },
});
function cli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: "utf8",
  });
}
function run(steps: unknown[], yearsWithMHPCO = 0) {
  const result = cli(steps, yearsWithMHPCO);
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
  return JSON.parse(result.stdout).results;
}

describe("MHPCO claim office", () => {
  it("empty items cost only the 5 G processing fee", () => {
    expect(run([quote([])])).toEqual([{ premium: 5 }]);
  });
  it("sword base 100 plus first insurance gives premium 115", () => {
    expect(run([quote([{ type: "sword" }])])).toEqual([{ premium: 115 }]);
  });
  it("amulet base 60 plus first insurance gives premium 71", () => {
    expect(run([quote([{ type: "amulet" }])])).toEqual([{ premium: 71 }]);
  });
  it("staff base 80 plus first insurance gives premium 93", () => {
    expect(run([quote([{ type: "staff" }])])).toEqual([{ premium: 93 }]);
  });
  it("potion base 40 plus first insurance gives premium 49", () => {
    expect(run([quote([{ type: "potion" }])])).toEqual([{ premium: 49 }]);
  });
  it("one rune base 25 gives rounded premium 33", () => {
    expect(run([quote([{ type: "rune" }])])).toEqual([{ premium: 33 }]);
  });
  it("one moonstone base 25 gives rounded premium 33", () => {
    expect(run([quote([{ type: "moonstone" }])])).toEqual([{ premium: 33 }]);
  });
  it("2 runes base 50 give premium 60", () => {
    expect(run([quote(Array.from({ length: 2 }, () => ({ type: "rune" })))])).toEqual([{ premium: 60 }]);
  });
  it("exactly 3 runes base 60 give premium 71", () => {
    expect(run([quote(Array.from({ length: 3 }, () => ({ type: "rune" })))])).toEqual([{ premium: 71 }]);
  });
  it("4 runes have no block: base 100, premium 115", () => {
    expect(run([quote(Array.from({ length: 4 }, () => ({ type: "rune" })))])).toEqual([{ premium: 115 }]);
  });
  it("7 runes base 175 yield 197.5 rounded up to 198", () => {
    expect(run([quote(Array.from({ length: 7 }, () => ({ type: "rune" })))])).toEqual([{ premium: 198 }]);
  });
  it("2 runes and 1 moonstone have base 75 and premium 88", () => {
    expect(run([quote([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])])).toEqual([{ premium: 88 }]);
  });
  it("3 runes and 3 moonstones form two blocks: base 120, premium 137", () => {
    const items = ["rune", "moonstone"].flatMap(type => Array.from({ length: 3 }, () => ({ type })));
    expect(run([quote(items)])).toEqual([{ premium: 137 }]);
  });
  it("newcomer cursed steel sword enchantment 3 costs 165", () => {
    expect(run([quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])])).toEqual([{ premium: 165 }]);
  });
  it("cursed sword and plain amulet surcharge only sword: premium 231", () => {
    expect(run([quote([{ type: "sword", cursed: true }, { type: "amulet" }])])).toEqual([{ premium: 231 }]);
  });
  it("enchantment exactly 5 adds 30 percent: sword premium 145", () => {
    expect(run([quote([{ type: "sword", enchantment: 5 }])])).toEqual([{ premium: 145 }]);
    expect(run([quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }])])).toEqual([{ premium: 211 }]);
  });
  it("cursed enchantment 5 sword stacks additive risks: premium 195", () => {
    expect(run([quote([{ type: "sword", cursed: true, enchantment: 5 }])])).toEqual([{ premium: 195 }]);
  });
  it("enchantment 4 plain sword has no risk surcharge: premium 115", () => {
    expect(run([quote([{ type: "sword", enchantment: 4 }])])).toEqual([{ premium: 115 }]);
  });
  it("enchantment 4 cursed sword has only curse risk: premium 165", () => {
    expect(run([quote([{ type: "sword", enchantment: 4, cursed: true }])])).toEqual([{ premium: 165 }]);
  });
  it("exactly 2 customer years discounts sword to premium 95", () => {
    expect(run([quote([{ type: "sword" }])], 2)).toEqual([{ premium: 95 }]);
    expect(run([quote([{ type: "sword", cursed: true }, { type: "amulet" }])], 2)).toEqual([{ premium: 199 }]);
  });
  it("1 customer year has no loyalty discount: premium 115", () => {
    expect(run([quote([{ type: "sword" }])], 1)).toEqual([{ premium: 115 }]);
  });
  it("3-year customer's second quote of a new cursed enchantment 7 sword costs 160", () => {
    expect(run([
      quote([{ type: "amulet" }]),
      quote([{ type: "sword", material: "steel", cursed: true, enchantment: 7 }]),
      quote([{ type: "sword", material: "steel", cursed: true, enchantment: 7 }]),
    ], 3)).toEqual([{ premium: 59 }, { premium: 160 }, { premium: 160 }]);
  });
  it("fractional item and policy modifiers round only final premium: cursed rune plus moonstone costs 73", () => {
    expect(run([quote([{ type: "rune", cursed: true }, { type: "moonstone" }])])).toEqual([{ premium: 73 }]);
  });
  it("regular steel enchantment 3 sword damage 500 pays 400 with cap 1600", () => {
    expect(run([quote([{ type: "sword", material: "steel", enchantment: 3 }]), claim([{ itemType: "sword", amount: 500 }])])).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("amulet value 600 sets cap 1200: damage 2000 pays 1200", () => {
    expect(run([quote([{ type: "amulet" }]), claim([{ itemType: "amulet", amount: 2000 }])], 5)).toEqual([
      { premium: 59 }, { payout: 1200, remainingCap: 0 },
    ]);
  });
  it("staff value 800 sets cap 1600: damage 2000 pays 1600", () => {
    expect(run([quote([{ type: "staff" }]), claim([{ itemType: "staff", amount: 2000 }])])).toEqual([
      { premium: 93 }, { payout: 1600, remainingCap: 0 },
    ]);
  });
  it("potion value 400 sets cap 800: damage 2000 pays 800", () => {
    expect(run([quote([{ type: "potion" }]), claim([{ itemType: "potion", amount: 2000 }])])).toEqual([
      { premium: 49 }, { payout: 800, remainingCap: 0 },
    ]);
  });
  it("rune value 250: damage 200 pays 100 and leaves cap 400", () => {
    expect(run([quote([{ type: "rune" }]), claim([{ itemType: "rune", amount: 200 }])])).toEqual([
      { premium: 33 }, { payout: 100, remainingCap: 400 },
    ]);
  });
  it("moonstone value 250 sets cap 500: damage 2000 pays 500", () => {
    expect(run([quote([{ type: "moonstone" }]), claim([{ itemType: "moonstone", amount: 2000 }])])).toEqual([
      { premium: 33 }, { payout: 500, remainingCap: 0 },
    ]);
  });
  it("dragon enchantment exactly 8 damage 1000 pays 400", () => {
    expect(run([quote([{ type: "sword", material: "dragon", enchantment: 8 }]), claim([{ itemType: "sword", amount: 1000 }])])).toEqual([
      { premium: 145 }, { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("dragon enchantment 9 damage 1000 pays 400: half reimbursement wins", () => {
    expect(run([quote([{ type: "sword", material: "dragon", enchantment: 9 }]), claim([{ itemType: "sword", amount: 1000 }])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("dragon enchantment 5 damage 800 pays 700", () => {
    expect(run([quote([{ type: "sword", material: "dragon", enchantment: 5 }]), claim([{ itemType: "sword", amount: 800 }])])[1]).toEqual({ payout: 700, remainingCap: 1300 });
  });
  it("steel enchantment 9 damage 1000 pays 400", () => {
    expect(run([quote([{ type: "sword", material: "steel", enchantment: 9 }]), claim([{ itemType: "sword", amount: 1000 }])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("sword damage 500 and amulet damage 300 pay 600 with separate deductibles and cap remaining 2600", () => {
    expect(run([quote([{ type: "sword" }, { type: "amulet" }]), claim([
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 },
    ])])).toEqual([{ premium: 181 }, { payout: 600, remainingCap: 2600 }]);
  });
  it("two swords insure 2000 with cap 4000 and two damage entries each deduct 100", () => {
    expect(run([quote([{ type: "sword" }, { type: "sword" }]), claim([
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 },
    ])])).toEqual([{ premium: 225 }, { payout: 800, remainingCap: 3200 }]);
  });
  it("cursed sword premium 165 still has cap 2000", () => {
    expect(run([quote([{ type: "sword", cursed: true }]), claim([{ itemType: "sword", amount: 5000 }])])).toEqual([
      { premium: 165 }, { payout: 2000, remainingCap: 0 },
    ]);
  });
  it("sword and 3-rune block insure 1750 with cap 3500", () => {
    expect(run([quote([{ type: "sword" }, ...Array.from({ length: 3 }, () => ({ type: "rune" }))]), claim([{ itemType: "sword", amount: 5000 }])])).toEqual([
      { premium: 181 }, { payout: 3500, remainingCap: 0 },
    ]);
  });
  it("successive sword claims of 1500 pay 1400 then 600, leaving 600 then 0", () => {
    expect(run([quote([{ type: "sword" }]),
      claim([{ itemType: "sword", amount: 1500 }]),
      claim([{ itemType: "sword", amount: 1500 }]),
      claim([{ itemType: "sword", amount: 1500 }]),
    ])).toEqual([{ premium: 115 }, { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 }]);
  });
  it("fractional payout 350.5 rounds down to 350 after half reimbursement and deductible", () => {
    expect(run([quote([{ type: "sword", enchantment: 8 }]), claim([{ itemType: "sword", amount: 901 }])])[1]).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("multiple fractional damages round only final payout: 350.5 plus 350.5 pays 701", () => {
    expect(run([quote([{ type: "sword", enchantment: 8 }, { type: "sword", enchantment: 8 }]), claim([
      { itemType: "sword", amount: 901 }, { itemType: "sword", amount: 901 },
    ])])[1]).toEqual({ payout: 701, remainingCap: 3299 });
  });
  it("damage below deductible pays zero without increasing cap", () => {
    expect(run([quote([{ type: "sword" }]), claim([{ itemType: "sword", amount: 50 }])])[1]).toEqual({ payout: 0, remainingCap: 2000 });
    expect(run([quote([{ type: "sword" }, { type: "amulet" }]), claim([
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 50 },
    ])])[1]).toEqual({ payout: 400, remainingCap: 2800 });
  });
  it("policy references use step indexes and maintain independent caps in result order", () => {
    expect(run([
      quote([{ type: "sword" }]), claim([{ itemType: "sword", amount: 500 }]),
      quote([{ type: "amulet" }]), claim([{ itemType: "amulet", amount: 200 }], 2),
      claim([{ itemType: "sword", amount: 1500 }]), claim([{ itemType: "amulet", amount: 2000 }], 2),
    ])).toEqual([{ premium: 115 }, { payout: 400, remainingCap: 1600 },
      { premium: 62 }, { payout: 100, remainingCap: 1100 },
      { payout: 1400, remainingCap: 200 }, { payout: 1100, remainingCap: 0 }]);
    expect(run([
      quote([{ type: "amulet", material: "silver", enchantment: 2, cursed: false }]),
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ], 5)).toEqual([{ premium: 59 }, { payout: 100, remainingCap: 1100 }]);
  });
  it("unknown quote broomstick exits nonzero with stderr and no stdout results", () => {
    for (const type of ["broomstick", "toString"]) {
      const result = cli([quote([{ type: "sword" }]), quote([{ type }])]);
      expect(result.status).not.toBe(0);
      expect(result.stderr.trim()).not.toBe("");
      expect(result.stdout).toBe("");
    }
  });
  it("uninsured amulet damage exits nonzero with stderr", () => {
    const result = cli([quote([{ type: "sword" }]), claim([
      { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 200 },
    ])]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("unknown damage item type exits nonzero with stderr", () => {
    const result = cli([quote([{ type: "sword" }]), claim([{ itemType: "broomstick", amount: 200 }])]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("negative damage -200 exits nonzero with stderr", () => {
    const result = cli([quote([{ type: "sword" }]), claim([{ itemType: "sword", amount: -200 }])]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("two sword damages with only one insured reject the whole claim via nonzero CLI exit", () => {
    const result = cli([quote([{ type: "sword" }]), claim([
      { itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 },
    ])]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
});
