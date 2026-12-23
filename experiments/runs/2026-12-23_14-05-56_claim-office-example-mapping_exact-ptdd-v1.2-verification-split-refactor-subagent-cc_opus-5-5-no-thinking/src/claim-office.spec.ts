import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario, type QuoteItem } from "./claim-office.js";

function premiumOf(items: QuoteItem[], yearsWithMHPCO = 0): number {
  const output = runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] });
  return (output.results[0] as { premium: number }).premium;
}

type Damage = { itemType: string; amount: number };

function claimResultsFor(items: QuoteItem[], ...claims: Damage[][]): unknown[] {
  const output = runScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({ op: "claim" as const, policy: 0, incident: { cause: "dragon attack", damages } })),
    ],
  });
  return output.results.slice(1);
}

function runCli(input: unknown) {
  return spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], {
    input: JSON.stringify(input),
    encoding: "utf8",
  });
}

const schemaExample = {
  customer: { yearsWithMHPCO: 5 },
  steps: [
    { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
    { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
  ],
};

function expectCliRejection(input: unknown): void {
  const result = runCli(input);
  expect(result.status).not.toBe(0);
  expect(result.stderr).not.toBe("");
  expect(result.stdout).toBe("");
}

function claimScenario(items: QuoteItem[], damages: Damage[]) {
  return {
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  };
}

// Chosen error contract: the spec only says the CLI "exits with a non-zero status
// code and writes an error description to stderr". The domain function
// `runScenario` therefore throws an `Error`; the CLI translates any thrown error
// into a non-zero exit, an error description on stderr, and no stdout results.

describe("MHPCO claim office", () => {
  describe("quote", () => {
    it("empty item list -> premium 5 G (only the processing fee)", () => {
      expect(premiumOf([])).toBe(5);
    });
    it("plain sword, newcomer first quote -> premium 115 G (100 base + 10 first insurance + 5 fee)", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 0, cursed: false }])).toBe(115);
    });
    it("plain amulet, newcomer -> premium 71 G (60 base + 6 first insurance + 5 fee)", () => {
      expect(premiumOf([{ type: "amulet", material: "silver", enchantment: 0, cursed: false }])).toBe(71);
    });
    it("plain staff, newcomer -> premium 93 G (80 base + 8 first insurance + 5 fee)", () => {
      expect(premiumOf([{ type: "staff", material: "oak", enchantment: 0, cursed: false }])).toBe(93);
    });
    it("plain potion, newcomer -> premium 49 G (40 base + 4 first insurance + 5 fee)", () => {
      expect(premiumOf([{ type: "potion", material: "glass", enchantment: 0, cursed: false }])).toBe(49);
    });
    it("2 runes, newcomer -> base 50 G -> premium 60 G", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }])).toBe(60);
    });
    it("3 runes, newcomer -> block base 60 G -> premium 71 G", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
    });
    it("7 runes, newcomer -> base 175 G -> 197.5 G rounded up in MHPCO's favor -> premium 198 G", () => {
      expect(premiumOf(Array.from({ length: 7 }, () => ({ type: "rune" })))).toBe(198);
    });
    it("2 runes + 1 moonstone, newcomer -> base 75 G (no block: different types) -> 87.5 G -> premium 88 G", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(88);
    });
    it("cursed steel sword enchantment 3, newcomer -> premium 165 G (100 + 50 curse + 10 first insurance + 5 fee)", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
    });
    it("cursed sword + plain amulet, newcomer -> 160 base + 50 curse (sword only) = 210, + 16 first insurance + 5 fee -> premium 231 G", () => {
      expect(
        premiumOf([
          { type: "sword", material: "steel", enchantment: 3, cursed: true },
          { type: "amulet", material: "silver", enchantment: 0, cursed: false },
        ]),
      ).toBe(231);
    });
    it("sword with exactly enchantment 5, newcomer -> premium 145 G (100 + 30 high enchantment + 10 + 5)", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 5, cursed: false }])).toBe(145);
    });
    it("customer with exactly 2 years, plain sword -> loyalty applies -> premium 95 G (100 - 20 + 10 + 5)", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 0, cursed: false }], 2)).toBe(95);
    });
    it("second quote of the scenario, newcomer, plain sword -> follow-up discount -> premium 100 G (100 + 10 - 15 + 5)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 0, cursed: false };
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [sword] },
          { op: "quote", items: [sword] },
        ],
      });
      expect(output.results).toEqual([{ premium: 115 }, { premium: 100 }]);
    });
    it("unknown item type broomstick in a quote -> runScenario throws an Error", () => {
      expect(() => premiumOf([{ type: "broomstick" }])).toThrow(Error);
    });
  });

  describe("claim", () => {
    it("regular steel sword enchantment 3, damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 500 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("rune (insurance value 250 G) damage 200 G -> payout 100 G, remainingCap 400 G", () => {
      expect(claimResultsFor([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it("steel sword enchantment 9, damage 1000 G -> payout 400 G (50 % then deductible), remainingCap 1600 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("sword enchantment 8, damage 901 G -> 350.5 G rounded down in MHPCO's favor -> payout 350 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 8, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 901 }])).toEqual([{ payout: 350, remainingCap: 1650 }]);
    });
    it("sword + amulet policy, dragon attack damages sword 500 G and amulet 300 G -> payout 600 G (deductible per item), remainingCap 2600 G (cap 3200 G)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
      expect(
        claimResultsFor(
          [sword, amulet],
          [
            { itemType: "sword", amount: 500 },
            { itemType: "amulet", amount: 300 },
          ],
        ),
      ).toEqual([{ payout: 600, remainingCap: 2600 }]);
    });
    it("plain staff policy, damage 500 G -> payout 400 G, remainingCap 1200 G (cap 2 x 800)", () => {
      const staff = { type: "staff", material: "oak", enchantment: 0, cursed: false };
      expect(claimResultsFor([staff], [{ itemType: "staff", amount: 500 }])).toEqual([{ payout: 400, remainingCap: 1200 }]);
    });
    it("plain potion policy, damage 300 G -> payout 200 G, remainingCap 600 G (cap 2 x 400)", () => {
      const potion = { type: "potion", material: "glass", enchantment: 0, cursed: false };
      expect(claimResultsFor([potion], [{ itemType: "potion", amount: 300 }])).toEqual([{ payout: 200, remainingCap: 600 }]);
    });
    it("moonstone (insurance value 250 G) damage 200 G -> payout 100 G, remainingCap 400 G", () => {
      expect(claimResultsFor([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 400 },
      ]);
    });
    it("sword insured, two successive claims of 1500 G -> first payout 1400 G remainingCap 600 G, second payout 600 G remainingCap 0 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 1500 }], [{ itemType: "sword", amount: 1500 }])).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("damage to an amulet when only a sword is insured -> runScenario throws an Error", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(() => claimResultsFor([sword], [{ itemType: "amulet", amount: 300 }])).toThrow(Error);
    });
    it("two sword damages when only one sword is insured -> runScenario throws an Error (whole claim rejected)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(() =>
        claimResultsFor(
          [sword],
          [
            { itemType: "sword", amount: 500 },
            { itemType: "sword", amount: 500 },
          ],
        ),
      ).toThrow(Error);
    });
    it("damage entry with amount -200 -> runScenario throws an Error", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(() => claimResultsFor([sword], [{ itemType: "sword", amount: -200 }])).toThrow(Error);
    });
  });

  describe("cli", () => {
    it("schema example via claim-office CLI -> stdout {results:[{premium:59},{payout:100,remainingCap:1100}]}, exit 0", () => {
      const result = runCli(schemaExample);
      expect(result.status).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
  });

  describe("validation", () => {
    it("4 runes, newcomer -> base 100 G (block requires exactly 3) -> premium 115 G -- relies on exactly-3 block test", () => {
      expect(premiumOf(Array.from({ length: 4 }, () => ({ type: "rune" })))).toBe(115);
    });
    it("3 runes + 3 moonstones, newcomer -> base 120 G (two separate blocks) -> premium 137 G -- relies on block and moonstone tests", () => {
      const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
      const moonstones = Array.from({ length: 3 }, () => ({ type: "moonstone" }));
      expect(premiumOf([...runes, ...moonstones])).toBe(137);
    });
    it("sword with enchantment 4, newcomer -> no high-enchantment surcharge -> premium 115 G -- relies on enchantment 5 test", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 4, cursed: false }])).toBe(115);
    });
    it("cursed sword with exactly enchantment 5, newcomer -> both surcharges -> premium 195 G -- relies on curse and enchantment tests", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("cursed sword with enchantment 4, newcomer -> only curse surcharge -> premium 165 G -- relies on curse and enchantment tests", () => {
      expect(premiumOf([{ type: "sword", material: "steel", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("long-standing customer (3 years) second quote, cursed sword enchantment 7 -> premium 160 G -- relies on all modifier tests", () => {
      const output = runScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] },
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
        ],
      });
      expect(output.results).toEqual([{ premium: 95 }, { premium: 160 }]);
    });
    it("dragon-material sword enchantment 9, damage 1000 G -> payout 400 G -- relies on 50 % clause test", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("dragon-material sword enchantment 5, damage 800 G -> payout 700 G -- relies on standard reimbursement", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 800 }])).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("dragon-material sword exactly enchantment 8, damage 1000 G -> payout 400 G -- relies on 50 % clause threshold", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8, cursed: false };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("two swords insured, both damaged 500 G -> payout 800 G (own deductible each), remainingCap 3200 G (cap 4000 G)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(
        claimResultsFor(
          [sword, { ...sword }],
          [
            { itemType: "sword", amount: 500 },
            { itemType: "sword", amount: 500 },
          ],
        ),
      ).toEqual([{ payout: 800, remainingCap: 3200 }]);
    });
    it("cursed sword insured, damage 500 G -> payout 400 G, remainingCap 1600 G (cap 2000 G, unmodified insurance value)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
      expect(claimResultsFor([sword], [{ itemType: "sword", amount: 500 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("sword + 3 runes insured, damage to sword 500 G -> remainingCap 3100 G (insurance sum 1750 G, cap 3500 G)", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
      expect(claimResultsFor([sword, ...runes], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 3100 },
      ]);
    });
    it("damage to an item with unknown type -> runScenario throws an Error -- relies on not-in-policy test", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3, cursed: false };
      expect(() => claimResultsFor([sword], [{ itemType: "broomstick", amount: 300 }])).toThrow(Error);
    });
    it("CLI with unknown quote item type -> non-zero exit, error on stderr, empty stdout", () => {
      expectCliRejection({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [{ type: "broomstick" }] }] });
    });
    it("CLI with damage to an item not in the policy -> non-zero exit, error on stderr", () => {
      expectCliRejection(claimScenario([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }]));
    });
    it("CLI with more sword damages than insured swords -> non-zero exit, error on stderr", () => {
      expectCliRejection(
        claimScenario(
          [{ type: "sword" }],
          [
            { itemType: "sword", amount: 500 },
            { itemType: "sword", amount: 500 },
          ],
        ),
      );
    });
    it("CLI with damage amount -200 -> non-zero exit, error on stderr", () => {
      expectCliRejection(claimScenario([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]));
    });
  });
});
