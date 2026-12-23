import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { type InsuredItem, runScenario } from "./claimOffice.js";

function runCli(scenario: unknown): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function claimResult(items: InsuredItem[], damages: { itemType: string; amount: number }[]): unknown {
  const { results } = runScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });
  return results[1];
}

function quotePremium(items: InsuredItem[], yearsWithMHPCO = 0): number {
  const { results } = runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] });
  return (results[0] as { premium: number }).premium;
}

// Premiums are observed as final quote premiums. For a newcomer (0 years) on a
// first quote: premium = ceil(base + item surcharges + 10% first insurance of base + 5 G fee).
// Error cases: the CLI exits non-zero and writes an error description to stderr
// (chosen reading: any non-empty stderr text; no specific message is specified).

describe("MHPCO claim office", () => {
  describe("quote", () => {
    it("empty item list -> premium 5 G (only the processing fee)", () => {
      expect(quotePremium([])).toBe(5);
    });
    it("plain sword, newcomer -> premium 115 G (100 base + 10 first insurance + 5 fee)", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 3, cursed: false }])).toBe(115);
    });
    it("plain amulet, newcomer -> premium 71 G (60 base + 6 + 5)", () => {
      expect(quotePremium([{ type: "amulet", material: "silver", enchantment: 2, cursed: false }])).toBe(71);
    });
    it("plain staff, newcomer -> premium 93 G (80 base + 8 + 5)", () => {
      expect(quotePremium([{ type: "staff", material: "oak", enchantment: 2, cursed: false }])).toBe(93);
    });
    it("plain potion, newcomer -> premium 49 G (40 base + 4 + 5)", () => {
      expect(quotePremium([{ type: "potion", material: "glass", enchantment: 1, cursed: false }])).toBe(49);
    });
    it("2 runes -> 50 G base premium -> premium 60 G", () => {
      expect(quotePremium([{ type: "rune" }, { type: "rune" }])).toBe(60);
    });
    it("3 runes -> 60 G base premium (block applies) -> premium 71 G", () => {
      expect(quotePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
    });
    it("7 runes -> 175 G base premium, 197.5 G rounded up in MHPCO's favor -> premium 198 G", () => {
      expect(quotePremium(Array.from({ length: 7 }, () => ({ type: "rune" })))).toBe(198);
    });
    it("2 runes + 1 moonstone -> 75 G base premium (no block: different types) -> premium 88 G", () => {
      expect(quotePremium([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(88);
    });
    it("cursed sword, newcomer -> premium 165 G (100 + 50 curse + 10 first insurance + 5)", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
    });
    it("sword with exactly enchantment 5 -> high-enchantment surcharge applies -> premium 145 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 5, cursed: false }])).toBe(145);
    });
    it("customer with exactly 2 years, plain sword -> loyalty discount applies -> premium 95 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 3, cursed: false }], 2)).toBe(95);
    });
    it("second quote in the scenario gets 15% follow-up discount: two plain swords, newcomer -> premiums 115 G then 100 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [sword] },
          { op: "quote", items: [sword] },
        ],
      });
      expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
    });
  });

  describe("claim", () => {
    it("regular steel sword enchantment 3, damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("rune (insurance value 250 G), damage 200 G -> payout 100 G, remainingCap 400 G", () => {
      expect(claimResult([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("amulet (insurance value 600 G), damage 200 G -> payout 100 G, remainingCap 1100 G", () => {
      const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
      expect(claimResult([amulet], [{ itemType: "amulet", amount: 200 }])).toEqual({ payout: 100, remainingCap: 1100 });
    });
    it("staff (insurance value 800 G), damage 500 G -> payout 400 G, remainingCap 1200 G", () => {
      const staff = { type: "staff", material: "oak", enchantment: 2, cursed: false };
      expect(claimResult([staff], [{ itemType: "staff", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1200 });
    });
    it("potion (insurance value 400 G), damage 300 G -> payout 200 G, remainingCap 600 G", () => {
      const potion = { type: "potion", material: "glass", enchantment: 1, cursed: false };
      expect(claimResult([potion], [{ itemType: "potion", amount: 300 }])).toEqual({ payout: 200, remainingCap: 600 });
    });
    it("moonstone (insurance value 250 G), damage 200 G -> payout 100 G, remainingCap 400 G", () => {
      expect(claimResult([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual({
        payout: 100,
        remainingCap: 400,
      });
    });
    it("steel sword enchantment 9, damage 1000 G -> 50% then deductible -> payout 400 G, remainingCap 1600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("steel sword enchantment 8, damage 901 G -> 350.5 G rounded down in MHPCO's favor -> payout 350 G, remainingCap 1650 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 8, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
    });
    it("sword, two successive claims of 1500 G -> payouts 1400 G (remainingCap 600 G) then 600 G (remainingCap 0 G)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const claim = { op: "claim" as const, policy: 0, incident: { cause: "troll", damages: [{ itemType: "sword", amount: 1500 }] } };
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [sword] }, claim, claim],
      });
      expect(results.slice(1)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
  });

  describe("CLI", () => {
    it("schema example via stdin -> stdout {results:[{premium:59},{payout:100,remainingCap:1100}]}", () => {
      const { stdout } = runCli({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        ],
      });
      expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it("quote with unknown item type broomstick -> non-zero exit, error on stderr, no results on stdout", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
      });
      expect(status).not.toBe(0);
      expect(stderr.trim()).not.toBe("");
      expect(stdout).not.toContain("results");
    });
    it("claim damaging an amulet when only a sword is insured -> non-zero exit, error on stderr naming the uninsured item", () => {
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        ],
      });
      expect(status).not.toBe(0);
      expect(stderr).toContain("amulet");
    });
    it("claim with two sword damages but only one sword insured -> non-zero exit, whole claim rejected", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
          {
            op: "claim",
            policy: 0,
            incident: { cause: "dragon attack", damages: [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 500 }] },
          },
        ],
      });
      expect(status).not.toBe(0);
      expect(stderr).toContain("sword");
      expect(stdout).not.toContain("payout");
    });
    it("claim damage entry with amount -200 -> non-zero exit, error on stderr", () => {
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
        ],
      });
      expect(status).not.toBe(0);
      expect(stderr.trim()).not.toBe("");
    });
  });

  describe("validation", () => {
    it("sword + amulet, dragon attack 500 G and 300 G -> deductible per damaged item -> payout 600 G, remainingCap 2600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
      expect(
        claimResult([sword, amulet], [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ]),
      ).toEqual({ payout: 600, remainingCap: 2600 });
    });
    it("cursed sword + plain amulet -> curse adds 50 G on the sword only -> 210 G + 16 first insurance + 5 -> premium 231 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
      const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
      expect(quotePremium([cursedSword, amulet])).toBe(231);
    });
    it("4 runes -> 100 G base premium (no block, requires exactly 3) -> premium 115 G", () => {
      expect(quotePremium(Array.from({ length: 4 }, () => ({ type: "rune" })))).toBe(115);
    });
    it("3 runes + 3 moonstones -> 120 G base premium (two separate blocks) -> premium 137 G", () => {
      const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
      const moonstones = Array.from({ length: 3 }, () => ({ type: "moonstone" }));
      expect(quotePremium([...runes, ...moonstones])).toBe(137);
    });
    it("1 rune -> 25 G base premium -> 32.5 rounded up -> premium 33 G", () => {
      expect(quotePremium([{ type: "rune" }])).toBe(33);
    });
    it("sword with enchantment 4 -> no high-enchantment surcharge -> premium 115 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 4, cursed: false }])).toBe(115);
    });
    it("cursed sword with exactly enchantment 5 -> both surcharges -> premium 195 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("cursed sword with enchantment 4 -> curse only -> premium 165 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("customer with 1 year, plain sword -> no loyalty discount -> premium 115 G", () => {
      expect(quotePremium([{ type: "sword", material: "steel", enchantment: 3, cursed: false }], 1)).toBe(115);
    });
    it("long-standing customer (3 years) second quote, cursed sword enchantment 7 -> premium 160 G (first insurance still applies)", () => {
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("two swords, dragon attack damages both 500 G each -> separate deductibles -> payout 800 G, remainingCap 3200 G (cap 4000)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(
        claimResult([sword, sword], [
          { itemType: "sword", amount: 500 },
          { itemType: "sword", amount: 500 },
        ]),
      ).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("cursed sword policy -> cap 2000 G from unmodified insurance value: damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
      expect(claimResult([cursedSword], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("sword + 3 runes block -> insurance sum 1750 G, cap 3500 G: sword damage 500 G -> payout 400 G, remainingCap 3100 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
      expect(claimResult([sword, ...runes], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 3100 });
    });
    it("dragon-material sword exactly enchantment 8, damage 1000 G -> payout 400 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("dragon-material sword enchantment 9, damage 1000 G -> 50% rule wins -> payout 400 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("dragon-material sword enchantment 5, damage 800 G -> full reimbursement -> payout 700 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5, cursed: false };
      expect(claimResult([sword], [{ itemType: "sword", amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("claim damaging an item with unknown type -> non-zero exit, error on stderr", () => {
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "broomstick", amount: 200 }] } },
        ],
      });
      expect(status).not.toBe(0);
      expect(stderr).toContain("broomstick");
    });
  });
});
