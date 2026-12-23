import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario, type Damage, type Item } from "./scenario.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

function premiumFor(items: Item[], customer = NEWCOMER) {
  const [result] = processScenario({ customer, steps: [{ op: "quote", items }] });
  return result;
}

function claimOn(items: Item[], ...claims: Damage[][]) {
  const claimSteps = claims.map((damages) => ({
    op: "claim" as const,
    policy: 0,
    incident: { cause: "dragon attack", damages },
  }));
  const [, ...results] = processScenario({ customer: NEWCOMER, steps: [{ op: "quote", items }, ...claimSteps] });
  return results;
}

function times(count: number, type: string): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

describe("MHPCO claim office", () => {
  describe("quote", () => {
    it("charges only the 5 G processing fee for an empty item list -- 5 G", () => {
      expect(premiumFor([])).toEqual({ premium: 5 });
    });
    it("adds the 10 % first insurance surcharge to a plain sword's 100 G base -- 115 G", () => {
      expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3 }])).toEqual({ premium: 115 });
    });
    it("prices amulet, staff and potion by the price list (60/80/40 G base) -- 71, 93, 49 G", () => {
      expect(["amulet", "staff", "potion"].map((type) => premiumFor([{ type }]))).toEqual([
        { premium: 71 },
        { premium: 93 },
        { premium: 49 },
      ]);
    });
    it("sums the base premiums of a sword and an amulet (160 G base) -- 181 G", () => {
      expect(premiumFor([{ type: "sword" }, { type: "amulet" }])).toEqual({ premium: 181 });
    });
    it("prices 2 runes and 2 moonstones at 25 G per component (50 G base each) -- 60 G each", () => {
      expect(premiumFor(times(2, "rune"))).toEqual({ premium: 60 });
      expect(premiumFor(times(2, "moonstone"))).toEqual({ premium: 60 });
    });
    it("offers 3 runes as a building block (60 G base) -- 71 G", () => {
      expect(premiumFor(times(3, "rune"))).toEqual({ premium: 71 });
    });
    it("offers 3 runes + 3 moonstones as two separate blocks (120 G base) -- 137 G", () => {
      expect(premiumFor([...times(3, "rune"), ...times(3, "moonstone")])).toEqual({ premium: 137 });
    });
    it("rounds the 197.5 G premium of 7 runes (175 G base) up -- 198 G", () => {
      expect(premiumFor(times(7, "rune"))).toEqual({ premium: 198 });
    });
    it("adds the 50 % risk surcharge to a newcomer's cursed sword -- 165 G", () => {
      expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
    });
    it("adds the 30 % surcharge to a sword with exactly enchantment 5 -- 145 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
    });
    it("grants the 20 % loyalty discount at exactly 2 years with MHPCO -- 95 G", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 2 })).toEqual({ premium: 95 });
    });
    it("grants the 15 % follow-up discount on the customer's second contract -- 115 G, then 100 G", () => {
      const plainSwordQuote = { op: "quote" as const, items: [{ type: "sword" }] };
      expect(processScenario({ customer: NEWCOMER, steps: [plainSwordQuote, plainSwordQuote] })).toEqual([
        { premium: 115 },
        { premium: 100 },
      ]);
    });
    it("rejects an unknown item type (reading: throws an error naming the type) -- broomstick", () => {
      expect(() => premiumFor([{ type: "broomstick" }])).toThrow(/broomstick/);
    });
  });

  describe("claim", () => {
    it("reimburses 500 G damage to a regular sword minus the 100 G deductible -- payout 400 G, remaining cap 1600 G", () => {
      const steelSword = { type: "sword", material: "steel", enchantment: 3 };
      expect(claimOn([steelSword], [{ itemType: "sword", amount: 500 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("caps amulet, staff, potion, rune and moonstone at twice their insurance value -- caps 1200, 1600, 800, 500, 500 G", () => {
      const remainingCapAfter100GPayout = (type: string) => claimOn([{ type }], [{ itemType: type, amount: 200 }]);
      expect(["amulet", "staff", "potion", "rune", "moonstone"].flatMap(remainingCapAfter100GPayout)).toEqual([
        { payout: 100, remainingCap: 1100 },
        { payout: 100, remainingCap: 1500 },
        { payout: 100, remainingCap: 700 },
        { payout: 100, remainingCap: 400 },
        { payout: 100, remainingCap: 400 },
      ]);
    });
    it("bases the cap on the sum of all insurance values, ignoring the block discount: sword + 3 runes = 1750 G -- cap 3500 G", () => {
      expect(claimOn([{ type: "sword" }, ...times(3, "rune")], [{ itemType: "sword", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 3400 },
      ]);
    });
    it("applies the deductible once per damaged item: sword 500 G + amulet 300 G -- payout 600 G", () => {
      const damages = [
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ];
      expect(claimOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([{ payout: 600, remainingCap: 2600 }]);
    });
    it("reimburses a steel sword with enchantment 9 at 50 % before the deductible: damage 1000 G -- payout 400 G", () => {
      expect(
        claimOn([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("rounds a 350.5 G payout down (enchantment 9, damage 901 G) -- payout 350 G, remaining cap 1650 G", () => {
      expect(claimOn([{ type: "sword", enchantment: 9 }], [{ itemType: "sword", amount: 901 }])).toEqual([
        { payout: 350, remainingCap: 1650 },
      ]);
    });
    it("pays nothing for damage below the deductible, without reducing other payouts (reading: floor per damage) -- 50 G + 500 G pays 400 G", () => {
      const damages = [
        { itemType: "sword", amount: 50 },
        { itemType: "amulet", amount: 500 },
      ];
      expect(claimOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([{ payout: 400, remainingCap: 2800 }]);
    });
    it("limits the payout to the cap: sword damage 2500 G -- payout 2000 G, remaining cap 0 G", () => {
      expect(claimOn([{ type: "sword" }], [{ itemType: "sword", amount: 2500 }])).toEqual([
        { payout: 2000, remainingCap: 0 },
      ]);
    });
    it("carries the remaining cap into the next claim: two claims of 1500 G -- 1400/600 G, then 600/0 G", () => {
      const damages = [{ itemType: "sword", amount: 1500 }];
      expect(claimOn([{ type: "sword" }], damages, damages)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("matches the n-th damage of a type to the n-th insured item of that type (reading): swords with enchantment 9 and 3, damage 1000 G each -- payout 1300 G", () => {
      const swords = [
        { type: "sword", enchantment: 9 },
        { type: "sword", enchantment: 3 },
      ];
      const swordDamage = { itemType: "sword", amount: 1000 };
      expect(claimOn(swords, [swordDamage, swordDamage])).toEqual([{ payout: 1300, remainingCap: 2700 }]);
    });
    it("rejects damage to an item that is not part of the policy (reading: throws an error naming the item type)", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }])).toThrow(/amulet/);
    });
    it("rejects a negative damage amount of -200 (reading: throws an error naming the amount)", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(/-200/);
    });
    it("rejects a claim on a policy that does not exist (reading: throws an error naming the policy)", () => {
      const claim = {
        op: "claim" as const,
        policy: 7,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] },
      };
      expect(() =>
        processScenario({ customer: NEWCOMER, steps: [{ op: "quote", items: [{ type: "sword" }] }, claim] }),
      ).toThrow(/policy.*7/i);
    });
  });

  describe("CLI", () => {
    it("reads a scenario from stdin and writes its results as JSON to stdout (schema example, 5 years) -- premium 59 G, payout 100 G, remaining cap 1100 G", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
        ],
      });
      expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
      expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it("exits non-zero with a one-line error description on stderr and empty stdout for an unknown item type", () => {
      const { status, stdout, stderr } = runCli({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
      });
      expect(status).not.toBe(0);
      expect(stdout).toBe("");
      expect(stderr).toMatch(/^.*broomstick.*\n$/);
    });
  });

  describe("validation", () => {
    it("charges 4 runes individually, no block (100 G base) -- 115 G", () => {
      expect(premiumFor(times(4, "rune"))).toEqual({ premium: 115 });
    });
    it("forms no block from 2 runes + 1 moonstone (75 G base, 87.5 G) -- 88 G", () => {
      expect(premiumFor([...times(2, "rune"), ...times(1, "moonstone")])).toEqual({ premium: 88 });
    });
    it("applies the curse surcharge only to the cursed sword, not to the plain amulet (210 G before fee and policy modifiers) -- 231 G", () => {
      expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
    });
    it("adds no enchantment surcharge at enchantment 4 -- plain 115 G, cursed 165 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
      expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
    });
    it("applies both surcharges to a cursed sword with enchantment 5 -- 195 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
    });
    it("grants no loyalty discount at 1 year with MHPCO -- 115 G", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 1 })).toEqual({ premium: 115 });
    });
    it("combines all modifiers on a long-standing customer's second contract (cursed, enchantment 7) -- 160 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const [, secondContract] = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "amulet" }] },
          { op: "quote", items: [cursedSword] },
        ],
      });
      expect(secondContract).toEqual({ premium: 160 });
    });
    it("covers two swords with cap 4000 G and a deductible for each of two sword damages -- payout 800 G, remaining cap 3200 G", () => {
      const swordDamage = { itemType: "sword", amount: 500 };
      expect(claimOn(times(2, "sword"), [swordDamage, swordDamage])).toEqual([{ payout: 800, remainingCap: 3200 }]);
    });
    it("bases the cap of sword + amulet on 1600 G -- cap 3200 G", () => {
      expect(claimOn([{ type: "sword" }, { type: "amulet" }], [])).toEqual([{ payout: 0, remainingCap: 3200 }]);
    });
    it("does not raise the cap for a cursed sword's premium surcharge -- cap 2000 G", () => {
      expect(claimOn([{ type: "sword", cursed: true }], [])).toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it("reimburses 200 G damage to a rune minus the deductible -- payout 100 G", () => {
      expect(claimOn([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 400 },
      ]);
    });
    it("applies the 50 % rule to dragon material at exactly enchantment 8: damage 1000 G -- payout 400 G", () => {
      expect(
        claimOn([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("lets the 50 % rule win over dragon material at enchantment 9: damage 1000 G -- payout 400 G", () => {
      expect(
        claimOn([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("fully reimburses dragon material at enchantment 5: damage 800 G -- payout 700 G", () => {
      expect(
        claimOn([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]),
      ).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("fully reimburses a steel sword at enchantment 7: damage 1000 G -- payout 900 G", () => {
      expect(
        claimOn([{ type: "sword", material: "steel", enchantment: 7 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 900, remainingCap: 1100 }]);
    });
    it("resolves a policy by its step index and keeps caps separate per policy across interleaved steps", () => {
      const claim = (policy: number, itemType: string) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "fire", damages: [{ itemType, amount: 500 }] },
      });
      const steps = [
        { op: "quote" as const, items: [{ type: "sword" }] },
        claim(0, "sword"),
        { op: "quote" as const, items: [{ type: "amulet" }] },
        claim(2, "amulet"),
        claim(0, "sword"),
      ];
      expect(processScenario({ customer: NEWCOMER, steps })).toEqual([
        { premium: 115 },
        { payout: 400, remainingCap: 1600 },
        { premium: 62 },
        { payout: 400, remainingCap: 800 },
        { payout: 400, remainingCap: 1200 },
      ]);
    });
    it("rejects damage to an unknown item type", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }])).toThrow(/broomstick/);
    });
    it("rejects the whole claim when a type is damaged more often than insured: two sword damages, one sword (reading: throws an error)", () => {
      const swordDamage = { itemType: "sword", amount: 500 };
      expect(() => claimOn([{ type: "sword" }], [swordDamage, swordDamage])).toThrow(/sword/);
    });
    it("CLI exits non-zero with a stderr description and empty stdout for uninsured, excess and negative damages, even after a successful quote", () => {
      const rejectedDamages = [
        [{ itemType: "amulet", amount: 200 }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "sword", amount: 500 },
        ],
        [{ itemType: "sword", amount: -200 }],
      ];
      for (const damages of rejectedDamages) {
        const { status, stdout, stderr } = runCli({
          customer: { yearsWithMHPCO: 0 },
          steps: [
            { op: "quote", items: [{ type: "sword" }] },
            { op: "claim", policy: 0, incident: { cause: "fire", damages } },
          ],
        });
        expect(status).not.toBe(0);
        expect(stdout).toBe("");
        expect(stderr).toMatch(/^.+\n$/);
      }
    });
  });
});
