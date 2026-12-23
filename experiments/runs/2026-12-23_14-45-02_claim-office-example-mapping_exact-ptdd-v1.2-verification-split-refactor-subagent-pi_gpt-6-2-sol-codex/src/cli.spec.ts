import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

function run(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: "utf8",
  });
}

function results(steps: unknown[], years = 0) {
  const cli = run(steps, years);
  expect(cli.status, cli.stderr).toBe(0);
  return JSON.parse(cli.stdout).results;
}

function quote(...items: {type: string; material?: string; enchantment?: number; cursed?: boolean}[]) {
  return { op: "quote", items };
}

function claim(policy: number, damages: {itemType: string; amount: number}[], cause = "fire") {
  return { op: "claim", policy, incident: { cause, damages } };
}

function expectRejected(steps: unknown[]) {
  const cli = run(steps);
  expect(cli.status).not.toBeNull();
  expect(cli.status).not.toBe(0);
  expect(cli.stderr.trim()).not.toBe("");
  expect(cli.stdout).toBe("");
}

describe("claim-office", () => {
  it("01 empty quote charges only the 5 G processing fee", () => {
    expect(results([quote()])).toEqual([{ premium: 5 }]);
  });
  it("02 new plain sword costs 115 G including first assessment", () => {
    expect(results([quote({ type: "sword" })])).toEqual([{ premium: 115 }]);
  });
  it("03 new plain amulet costs 71 G", () => {
    expect(results([quote({ type: "amulet" })])).toEqual([{ premium: 71 }]);
  });
  it("04 new plain staff costs 93 G", () => {
    expect(results([quote({ type: "staff" })])).toEqual([{ premium: 93 }]);
  });
  it("05 new plain potion costs 49 G", () => {
    expect(results([quote({ type: "potion" })])).toEqual([{ premium: 49 }]);
  });
  it("06 two runes cost 60 G after assessment and fee (50 G base)", () => {
    expect(results([quote({ type: "rune" }, { type: "rune" })])).toEqual([{ premium: 60 }]);
  });
  it("07 three runes cost 71 G after assessment and fee (60 G base)", () => {
    expect(results([quote(...Array.from({ length: 3 }, () => ({ type: "rune" })) )])).toEqual([{ premium: 71 }]);
  });
  it("08 two runes and a moonstone cost 88 G (75 G base, rounded up)", () => {
    expect(results([quote({ type: "rune" }, { type: "rune" }, { type: "moonstone" })])).toEqual([{ premium: 88 }]);
  });
  it("09 cursed sword and plain amulet cost 231 G with item-scoped curse", () => {
    expect(results([quote({ type: "sword", cursed: true }, { type: "amulet" })])).toEqual([{ premium: 231 }]);
  });
  it("10 enchantment 5 on one of two swords costs 255 G with scoped surcharge", () => {
    expect(results([quote({ type: "sword", enchantment: 5 }, { type: "sword" })])).toEqual([{ premium: 255 }]);
  });
  it("11 exactly 2 customer years reduces a sword quote to 95 G", () => {
    expect(results([quote({ type: "sword" })], 2)).toEqual([{ premium: 95 }]);
  });
  it("12 second sword contract costs 100 G with assessment and follow-up discount", () => {
    const sword = quote({ type: "sword" });
    expect(results([sword, sword])).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("13 regular steel sword with 500 G damage pays 400 G, leaving 1600 G", () => {
    const steps = [quote({ type: "sword", material: "steel", enchantment: 3 }), claim(0, [{ itemType: "sword", amount: 500 }])];
    expect(results(steps)[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("14 dragon attack damaging sword and amulet pays 600 G, leaving 2600 G", () => {
    const policy = quote({ type: "sword" }, { type: "amulet" });
    const damage = claim(0, [{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }], "dragon attack");
    expect(results([policy, damage])[1]).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("15 steel enchantment 9 halves damage before deductible: 400 G payout", () => {
    const policy = quote({ type: "sword", material: "steel", enchantment: 9 });
    expect(results([policy, claim(0, [{ itemType: "sword", amount: 1000 }])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("16 two 1500 G damages across successive claims exhaust the sword cap at 2000 G", () => {
    const damage = claim(0, [{ itemType: "sword", amount: 1500 }]);
    expect(results([quote({ type: "sword" }), damage, damage]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it("17 uninsured amulet damage exits nonzero with stderr and no stdout results", () => {
    expectRejected([quote({ type: "sword" }), claim(0, [{ itemType: "amulet", amount: 200 }])]);
  });
  it("18 negative damage exits nonzero with stderr and no stdout results", () => {
    expectRejected([quote({ type: "sword" }), claim(0, [{ itemType: "sword", amount: -200 }])]);
  });
  it("19 unknown quote item exits nonzero with stderr and no stdout results", () => {
    expectRejected([quote({ type: "broomstick" })]);
  });
  it("20 odd high-enchantment damage rounds only the final payout down to 350 G", () => {
    const policy = quote({ type: "sword", enchantment: 8 });
    expect(results([policy, claim(0, [{ itemType: "sword", amount: 901 }])])[1]).toEqual({ payout: 350, remainingCap: 1650 });
  });

  describe("validation", () => {
    it("21 four runes cost 115 G (100 G base; no block)", () => {
      const runes = Array.from({ length: 4 }, () => ({ type: "rune" }));
      expect(results([quote(...runes)])).toEqual([{ premium: 115 }]);
    });
    it("22 seven runes cost 198 G (175 G base; 197.5 G before rounding)", () => {
      const runes = Array.from({ length: 7 }, () => ({ type: "rune" }));
      expect(results([quote(...runes)])).toEqual([{ premium: 198 }]);
    });
    it("23 three runes and three moonstones cost 137 G (120 G base)", () => {
      const types = ["rune", "rune", "rune", "moonstone", "moonstone", "moonstone"];
      expect(results([quote(...types.map(type => ({ type })))] )).toEqual([{ premium: 137 }]);
    });
    it("24 new cursed enchantment 3 sword costs 165 G", () => {
      expect(results([quote({ type: "sword", material: "steel", enchantment: 3, cursed: true })])).toEqual([{ premium: 165 }]);
    });
    it("25 cursed sword at enchantment 5 costs 195 G with both surcharges", () => {
      expect(results([quote({ type: "sword", enchantment: 5, cursed: true })])).toEqual([{ premium: 195 }]);
    });
    it("26 cursed sword at enchantment 4 costs 165 G without enchantment surcharge", () => {
      expect(results([quote({ type: "sword", enchantment: 4, cursed: true })])).toEqual([{ premium: 165 }]);
    });
    it("27 plain sword at enchantment 4 costs 115 G", () => {
      expect(results([quote({ type: "sword", enchantment: 4 })])).toEqual([{ premium: 115 }]);
    });
    it("28 long-standing customer's second cursed enchantment 7 quote costs 160 G", () => {
      const first = quote({ type: "sword" });
      const second = quote({ type: "sword", material: "steel", enchantment: 7, cursed: true });
      expect(results([first, second], 3)).toEqual([{ premium: 95 }, { premium: 160 }]);
    });
    it("29 200 G rune damage pays 100 G, leaving 400 G", () => {
      const steps = [quote({ type: "rune" }), claim(0, [{ itemType: "rune", amount: 200 }])];
      expect(results(steps)[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("30 dragon-material sword at enchantment 5 pays 700 G, leaving 1300 G", () => {
      const policy = quote({ type: "sword", material: "dragon", enchantment: 5 });
      expect(results([policy, claim(0, [{ itemType: "sword", amount: 800 }])])[1]).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("31 dragon-material sword at enchantment 8 pays 400 G, leaving 1600 G", () => {
      const policy = quote({ type: "sword", material: "dragon", enchantment: 8 });
      expect(results([policy, claim(0, [{ itemType: "sword", amount: 1000 }])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("32 dragon-material sword at enchantment 9 pays 400 G, leaving 1600 G", () => {
      const policy = quote({ type: "sword", material: "dragon", enchantment: 9 });
      expect(results([policy, claim(0, [{ itemType: "sword", amount: 1000 }])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("33 two insured swords damaged separately pay 800 G, leaving 3200 G", () => {
      const policy = quote({ type: "sword" }, { type: "sword" });
      const damage = claim(0, [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 }], "dragon attack");
      expect(results([policy, damage])[1]).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("34 two sword damages for one insured sword exit nonzero with stderr and no stdout results", () => {
      const damage = { itemType: "sword", amount: 500 };
      expectRejected([quote({ type: "sword" }), claim(0, [damage, damage])]);
    });
    it("35 cursed sword retains the unmodified 2000 G cap", () => {
      const policy = quote({ type: "sword", cursed: true });
      expect(results([policy, claim(0, [])])).toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it("36 sword and three runes have a 3500 G cap despite the block discount", () => {
      const policy = quote({ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" });
      expect(results([policy, claim(0, [])])).toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it("37 schema example quotes 59 G and pays 100 G with 1100 G remaining", () => {
      const policy = quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false });
      const damage = claim(0, [{ itemType: "amulet", amount: 200 }]);
      expect(results([policy, damage], 5)).toEqual([{ premium: 59 }, { payout: 100, remainingCap: 1100 }]);
    });
    it("38 staff insurance value yields a 1600 G cap", () => {
      expect(results([quote({ type: "staff" }), claim(0, [])])[1]).toEqual({ payout: 0, remainingCap: 1600 });
    });
    it("39 potion insurance value yields an 800 G cap", () => {
      expect(results([quote({ type: "potion" }), claim(0, [])])[1]).toEqual({ payout: 0, remainingCap: 800 });
    });
    it("40 moonstone insurance value yields a 500 G cap", () => {
      expect(results([quote({ type: "moonstone" }), claim(0, [])])[1]).toEqual({ payout: 0, remainingCap: 500 });
    });
    it("41 unknown damage type exits nonzero with stderr and no stdout results", () => {
      expectRejected([quote({ type: "sword" }), claim(0, [{ itemType: "broomstick", amount: 200 }])]);
    });
    it("42 fractional reimbursements are summed before rounding to 701 G", () => {
      const sword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 901 };
      expect(results([quote(sword, sword), claim(0, [damage, damage])])[1]).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it("43 claim refers to quote step index even after an intervening claim", () => {
      const steps = [
        quote({ type: "sword" }), claim(0, [{ itemType: "sword", amount: 500 }]),
        quote({ type: "amulet" }), claim(2, [{ itemType: "amulet", amount: 200 }]),
      ];
      expect(results(steps)).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 },
        { premium: 62 }, { payout: 100, remainingCap: 1100 },
      ]);
    });
    it("44 later claims on an exhausted sword policy pay 0 G", () => {
      const damage = claim(0, [{ itemType: "sword", amount: 1500 }]);
      expect(results([quote({ type: "sword" }), damage, damage, damage])[3]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it("45 damage below the deductible pays 0 G and leaves the cap intact", () => {
      const steps = [quote({ type: "sword" }), claim(0, [{ itemType: "sword", amount: 99 }])];
      expect(results(steps)[1]).toEqual({ payout: 0, remainingCap: 2000 });
    });
  });
});
