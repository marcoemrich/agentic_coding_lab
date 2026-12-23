import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

function runCli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: "utf8",
  });
}

function quote(...items: { type: string; material?: string; enchantment?: number; cursed?: boolean }[]) {
  return { op: "quote", items };
}

function damage(itemType: string, amount: number) {
  return { itemType, amount };
}

function claim(policy: number, ...damages: ReturnType<typeof damage>[]) {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function expectResults(steps: unknown[], results: unknown[], years = 0) {
  const result = runCli(steps, years);
  expect(result.status, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toEqual({ results });
}

function expectRejected(steps: unknown[]) {
  const result = runCli(steps);
  expect(typeof result.status).toBe("number");
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
}

describe("claim office", () => {
  it("D01 empty quote costs 5 G", () => {
    const result = runCli([{ op: "quote", items: [] }]);
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 5 }] });
  });
  it("D02 main-item price list with initial assessment: 115, 71, 93, 49 G", () => {
    const prices = { sword: 115, amulet: 71, staff: 93, potion: 49 };
    for (const [type, premium] of Object.entries(prices)) {
      expectResults([quote({ type })], [{ premium }]);
    }
  });
  it("D03 two runes cost 50 G before assessment: 60 G total", () => {
    expectResults([quote({ type: "rune" }, { type: "rune" })], [{ premium: 60 }]);
  });
  it("D04 exactly three runes cost 60 G before assessment: 71 G total", () => {
    expectResults([quote(...Array.from({ length: 3 }, () => ({ type: "rune" })))], [{ premium: 71 }]);
  });
  it("D05 newcomer cursed sword costs 165 G", () => {
    expectResults([quote({ type: "sword", material: "steel", enchantment: 3, cursed: true })], [{ premium: 165 }]);
  });
  it("D06 enchantment 5 adds 30 G to the cursed sword: 195 G", () => {
    expectResults([quote({ type: "sword", enchantment: 5, cursed: true })], [{ premium: 195 }]);
  });
  it("D07 exactly two years earns loyalty: sword costs 95 G", () => {
    expectResults([quote({ type: "sword" })], [{ premium: 95 }], 2);
  });
  it("D08 follow-up keeps assessment and adds contract discount: 160 G", () => {
    expectResults([
      quote({ type: "sword" }),
      quote({ type: "sword", material: "steel", enchantment: 7, cursed: true }),
    ], [{ premium: 95 }, { premium: 160 }], 3);
  });
  it("D09 regular steel sword damage of 500 pays 400 G and leaves 1600 G", () => {
    expectResults([
      quote({ type: "sword", material: "steel", enchantment: 3 }),
      claim(0, damage("sword", 500)),
    ], [{ premium: 115 }, { payout: 400, remainingCap: 1600 }]);
  });
  it("D10 steel enchantment 9 halves damage before deductible: 400 G", () => {
    expectResults([
      quote({ type: "sword", material: "steel", enchantment: 9 }), claim(0, damage("sword", 1000)),
    ], [{ premium: 145 }, { payout: 400, remainingCap: 1600 }]);
  });
  it("D11 sequential claims exhaust the sword cap: 1400 G then 600 G", () => {
    expectResults([
      quote({ type: "sword" }), claim(0, damage("sword", 1500)), claim(0, damage("sword", 1500)),
    ], [{ premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it("D12 two damaged types each incur a deductible: 600 G, 2600 G left", () => {
    expectResults([
      quote({ type: "sword" }, { type: "amulet" }),
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages: [damage("sword", 500), damage("amulet", 300)] } },
    ], [{ premium: 181 }, { payout: 600, remainingCap: 2600 }]);
  });
  it("D13 duplicate insured swords match distinct damage entries: 600 G, 3400 G left", () => {
    expectResults([
      quote({ type: "sword" }, { type: "sword", enchantment: 8 }),
      claim(0, damage("sword", 500), damage("sword", 600)),
    ], [{ premium: 255 }, { payout: 600, remainingCap: 3400 }]);
  });
  it("D14 unknown quote type exits nonzero with stderr and no stdout", () => {
    expectRejected([quote({ type: "broomstick" })]);
  });
  it("D15 uninsured damage type exits nonzero with stderr and no stdout", () => {
    expectRejected([quote({ type: "sword" }), claim(0, damage("amulet", 300))]);
  });
  it("D16 negative damage exits nonzero with stderr and no stdout", () => {
    expectRejected([quote({ type: "sword" }), claim(0, damage("sword", -200))]);
  });
  it("D17 damage below the deductible pays zero and preserves the cap", () => {
    expectResults([
      quote({ type: "sword" }), claim(0, damage("sword", 50)),
    ], [{ premium: 115 }, { payout: 0, remainingCap: 2000 }]);
  });

  describe("validation", () => {
    it("V01 four and seven runes get no block: 115 and 198 G total", () => {
      for (const [count, premium] of [[4, 115], [7, 198]]) {
        expectResults([quote(...Array.from({ length: count }, () => ({ type: "rune" })))], [{ premium }]);
      }
    });
    it("V02 two runes and a moonstone are not alike: 88 G total", () => {
      expectResults([quote({ type: "rune" }, { type: "rune" }, { type: "moonstone" })], [{ premium: 88 }]);
    });
    it("V03 three runes and three moonstones form separate blocks: 137 G total", () => {
      const items = ["rune", "moonstone", "rune", "moonstone", "rune", "moonstone"].map((type) => ({ type }));
      expectResults([quote(...items)], [{ premium: 137 }]);
    });
    it("V04 curse applies only to the cursed sword with plain amulet: 231 G total", () => {
      expectResults([quote({ type: "sword", cursed: true }, { type: "amulet" })], [{ premium: 231 }]);
    });
    it("V05 enchantment 4 has no surcharge whether plain or cursed: 115 and 165 G", () => {
      expectResults([quote({ type: "sword", enchantment: 4 })], [{ premium: 115 }]);
      expectResults([quote({ type: "sword", enchantment: 4, cursed: true })], [{ premium: 165 }]);
    });
    it("V06 half-damage clause wins for dragon swords at enchantment 8 and 9: 400 G each", () => {
      for (const enchantment of [8, 9]) {
        expectResults([
          quote({ type: "sword", material: "dragon", enchantment }), claim(0, damage("sword", 1000)),
        ], [{ premium: 145 }, { payout: 400, remainingCap: 1600 }]);
      }
    });
    it("V07 dragon sword at enchantment 5 pays 700 G on 800 G damage", () => {
      expectResults([
        quote({ type: "sword", material: "dragon", enchantment: 5 }), claim(0, damage("sword", 800)),
      ], [{ premium: 145 }, { payout: 700, remainingCap: 1300 }]);
    });
    it("V08 rune damage pays 100 G with 400 G remaining", () => {
      expectResults([
        quote({ type: "rune" }), claim(0, damage("rune", 200)),
      ], [{ premium: 33 }, { payout: 100, remainingCap: 400 }]);
    });
    it("V09 premium modifiers do not affect a cursed sword's 2000 G cap", () => {
      expectResults([
        quote({ type: "sword", cursed: true }), claim(0, damage("sword", 2500)),
      ], [{ premium: 165 }, { payout: 2000, remainingCap: 0 }]);
    });
    it("V10 block does not reduce sword and three runes' 3500 G cap", () => {
      expectResults([
        quote({ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }),
        claim(0, damage("sword", 4000)),
      ], [{ premium: 181 }, { payout: 3500, remainingCap: 0 }]);
    });
    it("V11 payout of 350.5 G rounds down to 350 G only after aggregation", () => {
      const sword = { type: "sword", enchantment: 8 };
      expectResults([
        quote(sword, sword, sword),
        claim(0, damage("sword", 401), damage("sword", 401), damage("sword", 499)),
      ], [{ premium: 425 }, { payout: 350, remainingCap: 5650 }]);
    });
    it("V12 excessive same-type damages reject the whole claim with stderr and no stdout", () => {
      expectRejected([quote({ type: "sword" }), claim(0, damage("sword", 500), damage("sword", 300))]);
    });
    it("V13 unknown damage type exits nonzero with stderr and no stdout", () => {
      expectRejected([quote({ type: "sword" }), claim(0, damage("broomstick", 200))]);
    });
    it("V14 schema example returns amulet premium 59 G and payout 100 G with 1100 G remaining", () => {
      expectResults([
        quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
        claim(0, damage("amulet", 200)),
      ], [{ premium: 59 }, { payout: 100, remainingCap: 1100 }], 5);
    });
    it("V15 staff cap is 1600 G and potion cap is 800 G on independent policies", () => {
      expectResults([
        quote({ type: "staff" }), claim(0, damage("staff", 2000)),
        quote({ type: "potion" }), claim(2, damage("potion", 2000)),
      ], [
        { premium: 93 }, { payout: 1600, remainingCap: 0 },
        { premium: 43 }, { payout: 800, remainingCap: 0 },
      ]);
    });
    it("V16 moonstone permits ordinary claims and has a cap of 500 G", () => {
      expectResults([
        quote({ type: "moonstone" }), claim(0, damage("moonstone", 200)),
      ], [{ premium: 33 }, { payout: 100, remainingCap: 400 }]);
    });
    it("V17 enchantment 7 receives ordinary damage reimbursement", () => {
      expectResults([
        quote({ type: "sword", enchantment: 7 }), claim(0, damage("sword", 500)),
      ], [{ premium: 145 }, { payout: 400, remainingCap: 1600 }]);
    });
    it("V18 loyalty does not apply just below two years: 115 G", () => {
      expectResults([quote({ type: "sword" })], [{ premium: 115 }], 1);
    });
  });
});
