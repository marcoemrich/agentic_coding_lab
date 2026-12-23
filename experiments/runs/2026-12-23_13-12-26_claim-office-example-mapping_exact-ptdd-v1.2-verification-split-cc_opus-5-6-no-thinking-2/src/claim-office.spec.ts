import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  processScenario,
  type ClaimStep,
  type QuoteResult,
  type QuoteStep,
} from "./claim-office.js";
import type { ClaimResult, Damage } from "./claim.js";
import type { Item } from "./price-list.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

function premiumFor(items: Item[], customer = NEWCOMER): number {
  const { results } = processScenario({ customer, steps: [{ op: "quote", items }] });
  return (results[0] as QuoteResult).premium;
}

function itemsOf(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function claimOn(policy: number, damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

/** Insures the items as policy 0, then files one claim per list of damages. */
function claimResults(items: Item[], ...claims: Damage[][]): ClaimResult[] {
  const { results } = processScenario({
    customer: NEWCOMER,
    steps: [{ op: "quote", items }, ...claims.map((damages) => claimOn(0, damages))],
  });
  return results.slice(1) as ClaimResult[];
}

/** Payout for a single damage to a freshly insured sword. */
function swordPayout(sword: Omit<Item, "type">, amount: number): number {
  return claimResults([{ type: "sword", ...sword }], [{ itemType: "sword", amount }])[0].payout;
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync("node", ["--import", "tsx", "src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function runCliClaimOnSword(damages: Damage[]) {
  return runCli({
    customer: NEWCOMER,
    steps: [{ op: "quote", items: [{ type: "sword" }] }, claimOn(0, damages)],
  });
}

describe("Claim Office", () => {
  it("quotes an empty item list -- premium 5 (processing fee only)", () => {
    expect(premiumFor([])).toBe(5);
  });
  it("quotes a plain sword for a newcomer -- 100 base + 10 first insurance + 5 fee = 115", () => {
    expect(premiumFor([{ type: "sword" }])).toBe(115);
  });
  it("quotes a plain amulet for a newcomer -- 60 + 6 + 5 = 71", () => {
    expect(premiumFor([{ type: "amulet" }])).toBe(71);
  });
  it("quotes a plain staff for a newcomer -- 80 + 8 + 5 = 93", () => {
    expect(premiumFor([{ type: "staff" }])).toBe(93);
  });
  it("quotes a plain potion for a newcomer -- 40 + 4 + 5 = 49", () => {
    expect(premiumFor([{ type: "potion" }])).toBe(49);
  });
  it("quotes a rune, rounding the premium up -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumFor([{ type: "rune" }])).toBe(33);
  });
  it("quotes a moonstone -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumFor([{ type: "moonstone" }])).toBe(33);
  });
  it("sums item base premiums: 2 runes -- 50 + 5 + 5 = 60", () => {
    expect(premiumFor([{ type: "rune" }, { type: "rune" }])).toBe(60);
  });
  it("offers a building block of 3 runes -- 60 + 6 + 5 = 71", () => {
    expect(premiumFor([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
  });
  it("adds the curse surcharge: newcomer with a cursed sword -- premium 165", () => {
    expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("adds the high-enchantment surcharge at exactly enchantment 5 -- 100 + 30 + 10 + 5 = 145", () => {
    expect(premiumFor([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("grants the loyalty discount at exactly 2 years -- 100 - 20 + 10 + 5 = 95", () => {
    expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 2 })).toBe(95);
  });
  it("grants the follow-up discount on the second quote -- 100 + 10 - 15 + 5 = 100", () => {
    const quoteSword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };
    const { results } = processScenario({ customer: NEWCOMER, steps: [quoteSword, quoteSword] });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("throws an error naming the type when quoting an unknown item type (broomstick)", () => {
    expect(() => premiumFor([{ type: "broomstick" }])).toThrow(/broomstick/);
  });
  it("reimburses a regular sword, damage 500 -- payout 400, remaining cap 1600", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimResults([sword], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("caps an amulet policy at twice 600 -- damage 200: payout 100, remaining cap 1100", () => {
    expect(claimResults([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 1100 },
    ]);
  });
  it("caps a staff policy at twice 800 -- damage 200: payout 100, remaining cap 1500", () => {
    expect(claimResults([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 1500 },
    ]);
  });
  it("caps a potion policy at twice 400 -- damage 200: payout 100, remaining cap 700", () => {
    expect(claimResults([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 700 },
    ]);
  });
  it("reimburses a rune, damage 200, cap twice 250 -- payout 100, remaining cap 400", () => {
    expect(claimResults([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 400 },
    ]);
  });
  it("caps a moonstone policy at twice 250 -- damage 200: payout 100, remaining cap 400", () => {
    expect(claimResults([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 400 },
    ]);
  });
  it("sums insurance values and deducts 100 per damaged item: sword 500 + amulet 300 -- payout 600, remaining cap 2600", () => {
    expect(
      claimResults(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("never pays a negative amount when damage is below the deductible: damage 50 -- payout 0 (reading: no payout, no debt)", () => {
    expect(claimResults([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual([
      { payout: 0, remainingCap: 2000 },
    ]);
  });
  it("reimburses 50 % from exactly enchantment 8: dragon sword, damage 1000 -- payout 400", () => {
    const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(claimResults([dragonSword], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("rounds the payout down: enchantment 8 sword, damage 901 -- 350.5 -> 350", () => {
    expect(
      claimResults([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }]),
    ).toEqual([{ payout: 350, remainingCap: 1650 }]);
  });
  it("limits a single payout to the cap: sword, damage 5000 -- payout 2000, remaining cap 0", () => {
    expect(claimResults([{ type: "sword" }], [{ itemType: "sword", amount: 5000 }])).toEqual([
      { payout: 2000, remainingCap: 0 },
    ]);
  });
  it("exhausts the cap over successive claims: 1500 twice -- payout 1400 (cap 600), then 600 (cap 0)", () => {
    const damages = [{ itemType: "sword", amount: 1500 }];
    expect(claimResults([{ type: "sword" }], damages, damages)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("matches repeated damages to same-type items in policy order: swords enchantment 9 and 3, damage 1000 each -- 400 + 900 = 1300 (reading)", () => {
    const swords = [
      { type: "sword", enchantment: 9 },
      { type: "sword", enchantment: 3 },
    ];
    const damage = { itemType: "sword", amount: 1000 };
    expect(claimResults(swords, [damage, damage])).toEqual([{ payout: 1300, remainingCap: 2700 }]);
  });
  it("throws an error when a damaged item is not part of the policy (amulet on a sword policy)", () => {
    expect(() =>
      claimResults([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }]),
    ).toThrow(/amulet/);
  });
  it("throws an error for a negative damage amount (-200)", () => {
    expect(() =>
      claimResults([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]),
    ).toThrow(/-200/);
  });
  it("throws an error when a claim references a step that is not an earlier quote (reading)", () => {
    const steps = [
      { op: "quote" as const, items: [{ type: "sword" }] },
      claimOn(1, [{ itemType: "sword", amount: 200 }]),
    ];
    expect(() => processScenario({ customer: NEWCOMER, steps })).toThrow(/policy.*1/i);
  });
  it("CLI reads the schema example from stdin -- premium 59, payout 100, remaining cap 1100 on stdout", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    });
    expect({ status, output: JSON.parse(stdout || "null") }).toEqual({
      status: 0,
      output: { results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] },
    });
  });
  it("CLI rejects an unknown item type -- non-zero exit, one-line error on stderr, empty stdout", () => {
    expect(
      runCli({
        customer: NEWCOMER,
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          { op: "quote", items: [{ type: "broomstick" }] },
        ],
      }),
    ).toEqual({ status: 1, stdout: "", stderr: "claim-office: Unknown item type: broomstick\n" });
  });

  describe("validation", () => {
    it("4 runes form no block -- 100 + 10 + 5 = 115", () => {
      expect(premiumFor(itemsOf("rune", 4))).toBe(115);
    });
    it("7 runes form no block and round 197.5 up -- premium 198", () => {
      expect(premiumFor(itemsOf("rune", 7))).toBe(198);
    });
    it("2 runes + 1 moonstone form no block -- 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(premiumFor([...itemsOf("rune", 2), { type: "moonstone" }])).toBe(88);
    });
    it("3 runes + 3 moonstones form two blocks -- 120 + 12 + 5 = 137", () => {
      expect(premiumFor([...itemsOf("rune", 3), ...itemsOf("moonstone", 3)])).toBe(137);
    });
    it("3 swords form no block, blocks are for components only -- 300 + 30 + 5 = 335", () => {
      expect(premiumFor(itemsOf("sword", 3))).toBe(335);
    });
    it("cursed sword + plain amulet: curse applies to the sword only -- 210 + 16 + 5 = 231", () => {
      expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });
    it("cursed sword with enchantment 5 gets both surcharges -- 100 + 50 + 30 + 10 + 5 = 195", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("enchantment 4 gets no high-enchantment surcharge -- plain 115, cursed 165", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4 }])).toBe(115);
      expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("1 year with MHPCO earns no loyalty discount -- sword 115", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 1 })).toBe(115);
    });
    it("long-standing customer's second contract, cursed sword enchantment 7 -- premium 160", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [] },
          { op: "quote", items: [cursedSword] },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("the third quote also gets the follow-up discount -- sword 100", () => {
      const quoteSword: QuoteStep = { op: "quote", items: [{ type: "sword" }] };
      const { results } = processScenario({
        customer: NEWCOMER,
        steps: [quoteSword, quoteSword, quoteSword],
      });
      expect(results[2]).toEqual({ premium: 100 });
    });
    it("dragon sword, enchantment 9, damage 1000 -- payout 400", () => {
      expect(swordPayout({ material: "dragon", enchantment: 9 }, 1000)).toBe(400);
    });
    it("dragon sword, enchantment 5, damage 800 -- payout 700", () => {
      expect(swordPayout({ material: "dragon", enchantment: 5 }, 800)).toBe(700);
    });
    it("steel sword, enchantment 9, damage 1000 -- payout 400", () => {
      expect(swordPayout({ material: "steel", enchantment: 9 }, 1000)).toBe(400);
    });
    it("steel sword, enchantment 7, damage 1000 -- payout 900 (no 50 % clause)", () => {
      expect(swordPayout({ material: "steel", enchantment: 7 }, 1000)).toBe(900);
    });
    it("two swords: cap 4000 and a deductible per damage entry -- 500 twice: payout 800, remaining cap 3200", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResults(itemsOf("sword", 2), [damage, damage])).toEqual([
        { payout: 800, remainingCap: 3200 },
      ]);
    });
    it("only the final payout is rounded: two enchantment 8 swords, damage 901 each -- 350.5 + 350.5 = 701", () => {
      const sword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 901 };
      expect(claimResults([sword, sword], [damage, damage])[0].payout).toBe(701);
    });
    it("a cursed sword's cap ignores premium modifiers -- cap 2000", () => {
      expect(claimResults([{ type: "sword", cursed: true }], [])).toEqual([
        { payout: 0, remainingCap: 2000 },
      ]);
    });
    it("the block discount does not lower the insurance sum: sword + 3 runes -- cap 3500", () => {
      expect(claimResults([{ type: "sword" }, ...itemsOf("rune", 3)], [])).toEqual([
        { payout: 0, remainingCap: 3500 },
      ]);
    });
    it("claims on separate policies draw on separate caps", () => {
      const damages = [{ itemType: "sword", amount: 1500 }];
      const { results } = processScenario({
        customer: NEWCOMER,
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          claimOn(0, damages),
          { op: "quote", items: [{ type: "sword" }] },
          claimOn(2, damages),
        ],
      });
      expect([results[1], results[3]]).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });
    it("two sword damages with one insured sword reject the claim", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(() => claimResults([{ type: "sword" }], [damage, damage])).toThrow(/not covered.*sword/);
    });
    it("a damage entry with an unknown item type rejects the claim", () => {
      expect(() =>
        claimResults([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }]),
      ).toThrow(/broomstick/);
    });
    it("CLI rejects an uninsured damaged item -- non-zero exit, error on stderr, empty stdout", () => {
      const { status, stdout, stderr } = runCliClaimOnSword([{ itemType: "amulet", amount: 200 }]);
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("amulet");
    });
    it("CLI rejects more damages than insured items -- non-zero exit, error on stderr, empty stdout", () => {
      const damage = { itemType: "sword", amount: 500 };
      const { status, stdout, stderr } = runCliClaimOnSword([damage, damage]);
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("sword");
    });
    it("CLI rejects a negative damage amount -- non-zero exit, error on stderr, empty stdout", () => {
      const { status, stdout, stderr } = runCliClaimOnSword([{ itemType: "sword", amount: -200 }]);
      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toContain("-200");
    });
  });
});
