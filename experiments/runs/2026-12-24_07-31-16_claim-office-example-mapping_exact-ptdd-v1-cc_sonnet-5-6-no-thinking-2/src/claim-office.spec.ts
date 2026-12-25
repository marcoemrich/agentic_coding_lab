import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario, type Item } from "./claim-office.js";

function premiumFor(types: string[], yearsWithMHPCO = 0): unknown {
  return quoteOf(types.map((type) => ({ type })), yearsWithMHPCO);
}

function quoteOf(items: Item[], yearsWithMHPCO = 0): unknown {
  return processScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote" as const, items }] }).results[0];
}

function claimsOn(items: Item[], ...claims: [string, number][][]): unknown[] {
  const quote = { op: "quote" as const, items };
  const claimSteps = claims.map((damages) => ({
    op: "claim" as const,
    policy: 0,
    incident: { cause: "dragon", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
  }));
  return processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [quote, ...claimSteps] }).results.slice(1);
}

function runCli(scenario: unknown) {
  const options = { input: JSON.stringify(scenario), encoding: "utf8" as const };
  return spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], options);
}

describe("MHPCO Claim Office", () => {
  describe("quote: price list and fee", () => {
    it("charges only the 5 G processing fee for an empty item list", () => {
      const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote" as const, items: [] }] };
      expect(processScenario(scenario).results).toEqual([{ premium: 5 }]);
    });
    it("quotes a newcomer's plain sword: 100 base + 10 first insurance + 5 = 115", () => {
      expect(premiumFor(["sword"])).toEqual({ premium: 115 });
    });
    it("quotes an amulet (base 60): 71", () => {
      expect(premiumFor(["amulet"])).toEqual({ premium: 71 });
    });
    it("quotes a staff (base 80): 93", () => {
      expect(premiumFor(["staff"])).toEqual({ premium: 93 });
    });
    it("quotes a potion (base 40): 49", () => {
      expect(premiumFor(["potion"])).toEqual({ premium: 49 });
    });
    it("quotes a rune (base 25): 32.5 rounded up to 33", () => {
      expect(premiumFor(["rune"])).toEqual({ premium: 33 });
    });
    it("quotes a moonstone (base 25): 33", () => {
      expect(premiumFor(["moonstone"])).toEqual({ premium: 33 });
    });
    it("rejects an unknown item type with an error naming it", () => {
      expect(() => premiumFor(["broomstick"])).toThrow(/unknown item type: broomstick/i);
    });
  });

  describe("quote: component blocks", () => {
    it("2 runes are 50 base: 60", () => {
      expect(premiumFor(["rune", "rune"])).toEqual({ premium: 60 });
    });
    it("3 runes form a block of 60 base: 71", () => {
      expect(premiumFor(["rune", "rune", "rune"])).toEqual({ premium: 71 });
    });
    it("4 runes get no block, 100 base: 115", () => {
      expect(premiumFor(["rune", "rune", "rune", "rune"])).toEqual({ premium: 115 });
    });
    it("7 runes are 175 base: 197.5 rounded up to 198", () => {
      expect(premiumFor(Array<string>(7).fill("rune"))).toEqual({ premium: 198 });
    });
    it("2 runes + 1 moonstone are 75 base (different types are not alike): 88", () => {
      expect(premiumFor(["rune", "rune", "moonstone"])).toEqual({ premium: 88 });
    });
    it("3 runes + 3 moonstones are two blocks, 120 base: 137", () => {
      expect(premiumFor(["rune", "rune", "rune", "moonstone", "moonstone", "moonstone"])).toEqual({ premium: 137 });
    });
    it("6 runes get no block (a block requires exactly 3), 150 base: 170", () => {
      expect(premiumFor(Array<string>(6).fill("rune"))).toEqual({ premium: 170 });
    });
  });

  describe("quote: modifiers", () => {
    it("adds a 50 % surcharge for a cursed item: cursed sword, enchantment 3 = 165", () => {
      expect(quoteOf([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
    });
    it("applies the curse surcharge to the cursed item only: cursed sword + amulet = 231", () => {
      expect(quoteOf([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
    });
    it("adds 30 % for enchantment exactly 5: 145", () => {
      expect(quoteOf([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
    });
    it("adds no high-enchantment surcharge for enchantment 4: 115", () => {
      expect(quoteOf([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });
    it("adds only the curse surcharge for a cursed sword with enchantment 4: 165", () => {
      expect(quoteOf([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
    });
    it("adds both surcharges for a cursed sword with enchantment 5: 195", () => {
      expect(quoteOf([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
    });
    it("grants the 20 % loyalty discount at exactly 2 years: sword = 95", () => {
      expect(premiumFor(["sword"], 2)).toEqual({ premium: 95 });
    });
    it("grants no loyalty discount at 1 year: sword = 115", () => {
      expect(premiumFor(["sword"], 1)).toEqual({ premium: 115 });
    });
    it("grants 15 % off a follow-up contract and still charges first insurance: 100", () => {
      const step = { op: "quote" as const, items: [{ type: "sword" }] };
      const { results } = processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [step, step] });
      expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
    });
    it("quotes a long-standing customer's second contract, cursed sword enchantment 7: 160", () => {
      const first = { op: "quote" as const, items: [{ type: "amulet" }] };
      const second = { op: "quote" as const, items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] };
      const { results } = processScenario({ customer: { yearsWithMHPCO: 3 }, steps: [first, second] });
      expect(results[1]).toEqual({ premium: 160 });
    });
  });

  describe("claim: reimbursement", () => {
    it("pays damage minus 100 deductible for a regular sword: 500 -> 400, cap left 1600", () => {
      const results = claimsOn([{ type: "sword", material: "steel", enchantment: 3 }], [["sword", 500]]);
      expect(results).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("pays 100 for 200 damage to a rune, cap 500 -> 400", () => {
      expect(claimsOn([{ type: "rune" }], [["rune", 200]])).toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it("applies the deductible once per damaged item: sword 500 + amulet 300 = 600", () => {
      const results = claimsOn([{ type: "sword" }, { type: "amulet" }], [["sword", 500], ["amulet", 300]]);
      expect(results).toEqual([{ payout: 600, remainingCap: 2600 }]);
    });
    it("pays nothing, never a negative amount, for damage below the deductible (chosen reading)", () => {
      expect(claimsOn([{ type: "sword" }], [["sword", 50]])).toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it("reimburses 50 % at enchantment 9 for a steel sword: 1000 -> 400", () => {
      const results = claimsOn([{ type: "sword", material: "steel", enchantment: 9 }], [["sword", 1000]]);
      expect(results).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("reimburses fully at enchantment 7: 1000 -> 900", () => {
      const results = claimsOn([{ type: "sword", enchantment: 7 }], [["sword", 1000]]);
      expect(results).toEqual([{ payout: 900, remainingCap: 1100 }]);
    });
    it("reimburses 50 % at exactly enchantment 8 despite dragon material: 1000 -> 400", () => {
      const results = claimsOn([{ type: "sword", material: "dragon", enchantment: 8 }], [["sword", 1000]]);
      expect(results).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("lets the 50 % rule win over dragon material at enchantment 9: 1000 -> 400", () => {
      const results = claimsOn([{ type: "sword", material: "dragon", enchantment: 9 }], [["sword", 1000]]);
      expect(results).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("reimburses dragon material fully at enchantment 5: 800 -> 700", () => {
      const results = claimsOn([{ type: "sword", material: "dragon", enchantment: 5 }], [["sword", 800]]);
      expect(results).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("rounds the payout down: 901 at enchantment 9 = 350.5 -> 350", () => {
      const results = claimsOn([{ type: "sword", enchantment: 9 }], [["sword", 901]]);
      expect(results).toEqual([{ payout: 350, remainingCap: 1650 }]);
    });
    it("keeps fractions until the final payout: two damages of 350.5 = 701", () => {
      const sword = { type: "sword", enchantment: 9 };
      const results = claimsOn([sword, sword], [["sword", 901], ["sword", 901]]);
      expect(results).toEqual([{ payout: 701, remainingCap: 3299 }]);
    });
  });

  describe("claim: cap", () => {
    it("caps two swords at 4000 and treats each entry as its own damage", () => {
      const results = claimsOn([{ type: "sword" }, { type: "sword" }], [["sword", 500], ["sword", 500]]);
      expect(results).toEqual([{ payout: 800, remainingCap: 3200 }]);
    });
    it("caps sword + amulet at 3200", () => {
      expect(claimsOn([{ type: "sword" }, { type: "amulet" }], [["sword", 100]])).toEqual([{ payout: 0, remainingCap: 3200 }]);
    });
    it("caps a staff at twice 800", () => {
      expect(claimsOn([{ type: "staff" }], [["staff", 100]])).toEqual([{ payout: 0, remainingCap: 1600 }]);
    });
    it("caps a potion at twice 400", () => {
      expect(claimsOn([{ type: "potion" }], [["potion", 100]])).toEqual([{ payout: 0, remainingCap: 800 }]);
    });
    it("caps a moonstone at twice 250", () => {
      expect(claimsOn([{ type: "moonstone" }], [["moonstone", 100]])).toEqual([{ payout: 0, remainingCap: 500 }]);
    });
    it("caps a cursed sword at 2000, ignoring premium modifiers", () => {
      expect(claimsOn([{ type: "sword", cursed: true }], [["sword", 100]])).toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it("caps sword + 3 runes at 3500, ignoring the block discount", () => {
      const items = ["sword", "rune", "rune", "rune"].map((type) => ({ type }));
      expect(claimsOn(items, [["rune", 100]])).toEqual([{ payout: 0, remainingCap: 3500 }]);
    });
    it("exhausts the cap over two claims: 1400 / 600 left, then 600 / 0 left", () => {
      const results = claimsOn([{ type: "sword" }], [["sword", 1500]], [["sword", 1500]]);
      expect(results).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
    });
    it("uses the policy created at the referenced step index", () => {
      const quoteOfType = (type: string) => ({ op: "quote" as const, items: [{ type }] });
      const incident = { cause: "fire", damages: [{ itemType: "amulet", amount: 300 }] };
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [quoteOfType("sword"), quoteOfType("amulet"), { op: "claim" as const, policy: 1, incident }],
      });
      expect(results[2]).toEqual({ payout: 200, remainingCap: 1000 });
    });
  });

  describe("claim: rejections", () => {
    it("rejects more damage entries of a type than the policy covers", () => {
      expect(() => claimsOn([{ type: "sword" }], [["sword", 500], ["sword", 500]])).toThrow(/not covered: sword/i);
    });
    it("rejects damage to an item not on the policy", () => {
      expect(() => claimsOn([{ type: "sword" }], [["amulet", 300]])).toThrow(/not covered: amulet/i);
    });
    it("rejects damage to an unknown item type", () => {
      expect(() => claimsOn([{ type: "sword" }], [["broomstick", 300]])).toThrow(/not covered: broomstick/i);
    });
    it("rejects a negative damage amount", () => {
      expect(() => claimsOn([{ type: "sword" }], [["sword", -200]])).toThrow(/negative damage amount: -200/i);
    });
  });

  describe("claim-office CLI", () => {
    it("reads a scenario from stdin and writes results to stdout", () => {
      const { status, stdout } = runCli({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        ],
      });
      expect(status).toBe(0);
      expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it("exits non-zero with stderr and no stdout for an unknown quote item type", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, { op: "quote", items: [{ type: "broomstick" }] }],
      });
      expect(status).not.toBe(0);
      expect(stderr).toMatch(/unknown item type: broomstick/i);
      expect(stdout).toBe("");
    });
    it("exits non-zero with stderr for damage to an uncovered item", () => {
      const incident = { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] };
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, { op: "claim", policy: 0, incident }],
      });
      expect(status).not.toBe(0);
      expect(stderr).toMatch(/not covered: amulet/i);
    });
    it("exits non-zero with stderr for a negative damage amount", () => {
      const incident = { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] };
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, { op: "claim", policy: 0, incident }],
      });
      expect(status).not.toBe(0);
      expect(stderr).toMatch(/negative damage amount: -200/i);
    });
    it("exits non-zero with stderr for more damages than covered items", () => {
      const damage = { itemType: "sword", amount: 500 };
      const incident = { cause: "dragon", damages: [damage, damage] };
      const { status, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, { op: "claim", policy: 0, incident }],
      });
      expect(status).not.toBe(0);
      expect(stderr).toMatch(/not covered: sword/i);
    });
  });
});
