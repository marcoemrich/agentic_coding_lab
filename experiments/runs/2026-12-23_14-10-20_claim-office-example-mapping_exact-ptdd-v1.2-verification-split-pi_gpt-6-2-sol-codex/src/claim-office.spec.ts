import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Step, type Item, type Damage } from "./claim-office.js";

function run(steps: Step[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps }).results;
}

function cover(items: Item[]): Step {
  return { op: "quote", items };
}

function quote(items: Item[], yearsWithMHPCO: number) {
  const result = run([cover(items)], yearsWithMHPCO)[0];
  return result && "premium" in result ? result.premium : undefined;
}

const sword = [{ type: "sword" }];

function loss(damages: Damage[], policy = 0): Step {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function claim(items: Item[], damages: Damage[]) {
  return run([cover(items), loss(damages)])[1];
}

const damage1500 = [{ itemType: "sword", amount: 1500 }];

function invoke(steps: Step[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: "utf8",
  });
}

describe("MHPCO claim office", () => {
  it("empty quote costs 5 G", () => {
    expect(quote([], 0)).toBe(5);
  });
  it("first sword quote costs 115 G", () => {
    expect(quote(sword, 0)).toBe(115);
  });
  it("first amulet quote costs 71 G", () => {
    expect(quote([{ type: "amulet" }], 0)).toBe(71);
  });
  it("first staff quote costs 93 G", () => {
    expect(quote([{ type: "staff" }], 0)).toBe(93);
  });
  it("first potion quote costs 49 G", () => {
    expect(quote([{ type: "potion" }], 0)).toBe(49);
  });
  it("first rune quote costs 33 G", () => {
    expect(quote([{ type: "rune" }], 0)).toBe(33);
  });
  it("first moonstone quote costs 33 G", () => {
    expect(quote([{ type: "moonstone" }], 0)).toBe(33);
  });
  it("exactly three runes have a 60 G base and cost 71 G", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }], 0)).toBe(71);
  });
  it("newcomer with a cursed sword costs 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }], 0)).toBe(165);
  });
  it("enchantment 5 adds a surcharge, costing 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }], 0)).toBe(145);
  });
  it("loyalty starts at exactly 2 years, costing 95 G", () => {
    expect(quote(sword, 2)).toBe(95);
  });
  it("second contract discounts a newly insured sword to 100 G", () => {
    expect(run([cover(sword), cover(sword)], 0)).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("regular steel sword with 500 G damage pays 400 G, leaving 1600 G", () => {
    expect(claim([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("amulet cap starts at 1200 G and damage pays 200 G", () => {
    expect(claim([{ type: "amulet" }], [{ itemType: "amulet", amount: 300 }])).toEqual({ payout: 200, remainingCap: 1000 });
  });
  it("staff cap starts at 1600 G and damage pays 200 G", () => {
    expect(claim([{ type: "staff" }], [{ itemType: "staff", amount: 300 }])).toEqual({ payout: 200, remainingCap: 1400 });
  });
  it("potion cap starts at 800 G and damage pays 200 G", () => {
    expect(claim([{ type: "potion" }], [{ itemType: "potion", amount: 300 }])).toEqual({ payout: 200, remainingCap: 600 });
  });
  it("rune cap starts at 500 G and damage pays 100 G", () => {
    expect(claim([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("moonstone cap starts at 500 G and damage pays 100 G", () => {
    expect(claim([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("two damaged items each pay a 100 G deductible, leaving 2600 G after a 600 G payout", () => {
    expect(claim([{ type: "sword" }, { type: "amulet" }], [{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }])).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("enchantment 8 beats dragon reimbursement, paying 400 G", () => {
    expect(claim([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("damage below the deductible pays zero, leaving 2000 G", () => {
    expect(claim(sword, [{ itemType: "sword", amount: 50 }])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("successive sword claims pay 1400 G, then 600 G, then zero", () => {
    expect(run([cover(sword), loss(damage1500), loss(damage1500), loss(damage1500)], 0)).toEqual([{ premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 }]);
  });
  it("CLI reads the schema example and returns 59 G premium, 100 G payout and 1100 G remaining", () => {
    const result = invoke([cover([{ type: "amulet", material: "silver", enchantment: 2, cursed: false }]), loss([{ itemType: "amulet", amount: 200 }])], 5);
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("unknown quote type exits nonzero, describes error on stderr and emits no results", () => {
    const result = invoke([cover(sword), cover([{ type: "broomstick" }])]);
    expect(result.status).toEqual(expect.any(Number));
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("excess sword damages reject the whole claim with nonzero status, stderr and no results", () => {
    const result = invoke([cover(sword), loss([{ itemType: "sword", amount: 300 }, { itemType: "sword", amount: 200 }])]);
    expect(result.status).toEqual(expect.any(Number));
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });
  it("negative damage exits nonzero with stderr and no results", () => {
    const result = invoke([cover(sword), loss([{ itemType: "sword", amount: -200 }])]);
    expect(result.status).toEqual(expect.any(Number));
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });

  describe("validation", () => {
    it("two sword damages match two insured swords, paying 600 G from a 4000 G cap", () => {
      expect(claim([{ type: "sword" }, { type: "sword" }], [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }])).toEqual({ payout: 600, remainingCap: 3400 });
    });
    it("uninsured amulet damage exits nonzero with stderr and no results", () => {
      const result = invoke([cover(sword), loss([{ itemType: "amulet", amount: 200 }])]);
      expect(result.status).toEqual(expect.any(Number));
      expect(result.status).not.toBe(0);
      expect(result.stderr.trim()).not.toBe("");
      expect(result.stdout).toBe("");
    });
    it("two runes have a 50 G base and cost 60 G", () => {
      expect(quote([{ type: "rune" }, { type: "rune" }], 0)).toBe(60);
    });
    it("four runes do not receive a block: 100 G base and 115 G premium", () => {
      expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], 0)).toBe(115);
    });
    it("seven runes do not receive a block: 175 G base and 198 G premium", () => {
      expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], 0)).toBe(198);
    });
    it("two runes and a moonstone are not alike: 75 G base and 88 G premium", () => {
      expect(quote([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }], 0)).toBe(88);
    });
    it("three runes and three moonstones form separate blocks: 120 G base and 137 G premium", () => {
      expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" }], 0)).toBe(137);
    });
    it("curse surcharge is scoped to the sword, giving 231 G with a plain amulet", () => {
      expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }], 0)).toBe(231);
    });
    it("curse and high enchantment both apply at enchantment 5 for 195 G", () => {
      expect(quote([{ type: "sword", enchantment: 5, cursed: true }], 0)).toBe(195);
    });
    it("enchantment 4 adds no surcharge with a curse: 165 G", () => {
      expect(quote([{ type: "sword", enchantment: 4, cursed: true }], 0)).toBe(165);
    });
    it("enchantment 4 adds no surcharge without a curse: 115 G", () => {
      expect(quote([{ type: "sword", enchantment: 4 }], 0)).toBe(115);
    });
    it("one year does not qualify for loyalty: 115 G", () => {
      expect(quote(sword, 1)).toBe(115);
    });
    it("long-standing second contract keeps first-insurance assessment and costs 160 G", () => {
      expect(run([cover(sword), cover([{ type: "sword", material: "steel", cursed: true, enchantment: 7 }])], 3)).toEqual([{ premium: 95 }, { premium: 160 }]);
    });
    it("policy-wide modifiers use the sum of undiscounted item bases, giving 175 G", () => {
      expect(run([cover(sword), cover([{ type: "sword", cursed: true }, { type: "amulet" }])], 3)).toEqual([{ premium: 95 }, { premium: 175 }]);
    });
    it("dragon sword at enchantment 9 pays 400 G", () => {
      expect(claim([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("dragon sword at enchantment 5 pays 700 G", () => {
      expect(claim([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("steel sword at enchantment 9 pays 400 G", () => {
      expect(claim([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("curse does not raise the 2000 G sword cap", () => {
      expect(claim([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("a sword and three runes start with 3500 G of cap despite block pricing", () => {
      expect(claim([{ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], [])).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it("payout of 350.5 G rounds down to 350 G and preserves 1650 G cap", () => {
      expect(claim([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
    });
    it("two half-G reimbursements add before rounding, paying 801 G", () => {
      expect(claim([{ type: "sword", enchantment: 8 }, { type: "amulet", enchantment: 8 }], [{ itemType: "sword", amount: 1001 }, { itemType: "amulet", amount: 1001 }])).toEqual({ payout: 801, remainingCap: 2399 });
    });
    it("claims do not count as contracts and a later policy uses its quote step index", () => {
      expect(run([cover(sword), loss(damage1500), cover(sword), loss(damage1500, 2)], 0)).toEqual([{ premium: 115 }, { payout: 1400, remainingCap: 600 }, { premium: 100 }, { payout: 1400, remainingCap: 600 }]);
    });
    it("unknown damaged item exits nonzero with stderr and no results", () => {
      const result = invoke([cover(sword), loss([{ itemType: "broomstick", amount: 200 }]) ]);
      expect(result.status).toEqual(expect.any(Number));
      expect(result.status).not.toBe(0);
      expect(result.stderr.trim()).not.toBe("");
      expect(result.stdout).toBe("");
    });
    it("high enchantment is scoped to the sword, giving 211 G with a plain amulet", () => {
      expect(quote([{ type: "sword", enchantment: 5 }, { type: "amulet" }], 0)).toBe(211);
    });
    it("enchantment 7 reimburses in full, paying 400 G", () => {
      expect(claim([{ type: "sword", enchantment: 7 }], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
  });
});
