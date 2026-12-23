import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const run = (steps: unknown[], yearsWithMHPCO = 0) => spawnSync("./claim-office", {
  input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
  encoding: "utf8",
});

const expectRejection = (steps: unknown[]) => {
  const cli = run(steps);
  expect(cli.status).not.toBeNull();
  expect(cli.status).not.toBe(0);
  expect(cli.stderr.trim()).not.toBe("");
  expect(cli.stdout).toBe("");
};

const results = (steps: unknown[], years = 0) => {
  const cli = run(steps, years);
  expect(cli.status, cli.stderr).toBe(0);
  return JSON.parse(cli.stdout).results;
};

const quote = (...items: { type: string; enchantment?: number; cursed?: boolean; material?: string }[]) => ({ op: "quote", items });

const claim = (damages: [string, number][], policy = 0, cause = "fire") => ({
  op: "claim", policy, incident: { cause, damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});

describe("MHPCO claim office", () => {
  it("quotes an empty policy for 5 G through the CLI", () => {
    expect(results([quote()])).toEqual([{ premium: 5 }]);
  });
  it("prices each catalog entry with first assessment and fee: 115, 71, 93, 49, 33, 33 G", () => {
    for (const [type, premium] of [["sword", 115], ["amulet", 71], ["staff", 93], ["potion", 49], ["rune", 33], ["moonstone", 33]] as const) {
      expect(results([quote({ type })])).toEqual([{ premium }]);
    }
  });
  it("surcharges only the cursed sword on a sword and amulet policy, quoting 231 G", () => {
    expect(results([quote({ type: "sword", cursed: true }, { type: "amulet" })])).toEqual([{ premium: 231 }]);
  });
  it("adds the enchantment surcharge at level 5, quoting 195 G for a cursed sword", () => {
    expect(results([quote({ type: "sword", cursed: true, enchantment: 5 })])).toEqual([{ premium: 195 }]);
  });
  it("applies loyalty at exactly two years, quoting 95 G for a sword", () => {
    expect(results([quote({ type: "sword" })], 2)).toEqual([{ premium: 95 }]);
  });
  it("keeps first assessment on the second contract while discounting it, quoting 160 G", () => {
    expect(results([quote(), quote({ type: "sword", cursed: true, enchantment: 7 })], 3)[1]).toEqual({ premium: 160 });
  });
  it("prices exactly three runes at a 60 G base, quoting 71 G", () => {
    expect(results([quote(...Array.from({ length: 3 }, () => ({ type: "rune" })) )])).toEqual([{ premium: 71 }]);
  });
  it("rejects an unknown quoted type with nonzero status, stderr and no stdout results", () => {
    expectRejection([quote({ type: "broomstick" })]);
  });
  it("deducts 100 G from standard damage and uses each catalog insurance value for the cap", () => {
    for (const [type, value] of [["sword", 1000], ["amulet", 600], ["staff", 800], ["potion", 400], ["rune", 250], ["moonstone", 250]] as const) {
      expect(results([quote({ type }), claim([[type, 500]])])[1]).toEqual({ payout: 400, remainingCap: 2 * value - 400 });
    }
  });
  it("deducts 100 G per damaged item, paying 600 G on the sword and amulet claim", () => {
    expect(results([quote({ type: "sword" }, { type: "amulet" }), claim([["sword", 500], ["amulet", 300]], 0, "dragon attack")])[1]).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("halves damage at enchantment 8 before the deductible even on dragon material, paying 400 G", () => {
    expect(results([quote({ type: "sword", enchantment: 8, material: "dragon" }), claim([["sword", 1000]])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("rounds down only after combining fractional reimbursements, paying 1051 G", () => {
    expect(results([quote(...["sword", "amulet", "staff"].map(type => ({ type, enchantment: 8 }))), claim([["sword", 901], ["amulet", 901], ["staff", 901]])])[1]).toEqual({ payout: 1051, remainingCap: 3749 });
  });
  it("remembers cap consumption and limits successive 1500 G damages to payouts of 1400 and 600 G", () => {
    expect(results([quote({ type: "sword" }), claim([["sword", 1500]]), claim([["sword", 1500]])]).slice(1)).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it("matches duplicate damage entries to distinct insured items, paying 600 G for two swords", () => {
    expect(results([quote({ type: "sword" }, { type: "sword", enchantment: 8 }), claim([["sword", 500], ["sword", 600]], 0, "dragon attack")])[1]).toEqual({ payout: 600, remainingCap: 3400 });
  });
  it("rejects excess entries of an insured type with nonzero status, stderr and no stdout results", () => {
    expectRejection([quote({ type: "sword" }), claim([["sword", 500], ["sword", 300]])]);
  });
  it("rejects negative damage with nonzero status and stderr", () => {
    expectRejection([quote({ type: "sword" }), claim([["sword", -200]])]);
  });
  describe("validation", () => {
    it("prices two runes at 50 G base, quoting 60 G", () => {
      expect(results([quote({ type: "rune" }, { type: "rune" })])).toEqual([{ premium: 60 }]);
    });
    it("prices four runes at 100 G base, quoting 115 G", () => {
      expect(results([quote(...Array.from({ length: 4 }, () => ({ type: "rune" })) )])).toEqual([{ premium: 115 }]);
    });
    it("prices seven runes at 175 G base, rounding 197.5 G up to 198 G", () => {
      expect(results([quote(...Array.from({ length: 7 }, () => ({ type: "rune" })) )])).toEqual([{ premium: 198 }]);
    });
    it("does not mix two runes and a moonstone into a block: 75 G base and 88 G quote", () => {
      expect(results([quote({ type: "rune" }, { type: "rune" }, { type: "moonstone" })])).toEqual([{ premium: 88 }]);
    });
    it("prices three runes and three moonstones as separate blocks: 120 G base and 137 G quote", () => {
      const items = ["rune", "moonstone"].flatMap(type => Array.from({ length: 3 }, () => ({ type })));
      expect(results([quote(...items)])).toEqual([{ premium: 137 }]);
    });
    it("does not surcharge enchantment 4 on a plain sword: 115 G", () => {
      expect(results([quote({ type: "sword", enchantment: 4 })])).toEqual([{ premium: 115 }]);
    });
    it("charges only the curse at enchantment 4: 165 G", () => {
      expect(results([quote({ type: "sword", enchantment: 4, cursed: true })])).toEqual([{ premium: 165 }]);
    });
    it("quotes the newcomer’s cursed enchantment-3 sword at 165 G and caps it at 2000 G", () => {
      expect(results([quote({ type: "sword", material: "steel", enchantment: 3, cursed: true }), claim([])])).toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it("rounds only the final premium: follow-up rune with loyalty quotes 24 G", () => {
      expect(results([quote(), quote({ type: "rune" })], 2)[1]).toEqual({ premium: 24 });
    });
    it("covers ordinary rune damage of 200 G for 100 G", () => {
      expect(results([quote({ type: "rune" }), claim([["rune", 200]])])[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("pays 400 G for a dragon sword at enchantment 9", () => {
      expect(results([quote({ type: "sword", material: "dragon", enchantment: 9 }), claim([["sword", 1000]])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("pays 700 G for a dragon sword at enchantment 5", () => {
      expect(results([quote({ type: "sword", material: "dragon", enchantment: 5 }), claim([["sword", 800]])])[1]).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("pays 400 G for a steel sword at enchantment 9", () => {
      expect(results([quote({ type: "sword", material: "steel", enchantment: 9 }), claim([["sword", 1000]])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("rounds a 350.5 G payout down to 350 G", () => {
      expect(results([quote({ type: "sword", enchantment: 8 }), claim([["sword", 901]])])[1]).toEqual({ payout: 350, remainingCap: 1650 });
    });
    it("preserves full insurance values for a sword and three runes, capping at 3500 G", () => {
      expect(results([quote({ type: "sword" }, ...Array.from({ length: 3 }, () => ({ type: "rune" }))), claim([])])[1]).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it("rejects uninsured known amulet damage with nonzero status and stderr", () => {
      expectRejection([quote({ type: "sword" }), claim([["amulet", 300]])]);
    });
    it("rejects unknown damage types with nonzero status and stderr", () => {
      expectRejection([quote({ type: "sword" }), claim([["broomstick", 300]])]);
    });
    it("runs the schema example through the CLI: 59 G premium, 100 G payout, 1100 G remaining", () => {
      expect(results([quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }), claim([["amulet", 200]])], 5)).toEqual([{ premium: 59 }, { payout: 100, remainingCap: 1100 }]);
    });
    it("uses the quote step index and tracks each policy separately: 1900 G remains on each sword policy", () => {
      expect(results([quote({ type: "sword" }), claim([["sword", 200]]), quote({ type: "sword" }), claim([["sword", 200]], 2)])).toEqual([{ premium: 115 }, { payout: 100, remainingCap: 1900 }, { premium: 100 }, { payout: 100, remainingCap: 1900 }]);
    });
    it("does not pay or consume cap when damage is below the deductible", () => {
      expect(results([quote({ type: "sword" }), claim([["sword", 50]])])[1]).toEqual({ payout: 0, remainingCap: 2000 });
    });
  });
});
