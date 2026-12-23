import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { Damage } from "./damage-coverage.js";
import type { Item } from "./item.js";
import { policyBasePremium } from "./policy-base-premium.js";
import { processScenario } from "./scenario.js";

const newcomer = { yearsWithMHPCO: 0 };
const quote = (...items: Item[]) => ({ op: "quote" as const, items });
const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages },
});

const premiumFor = (customer: { yearsWithMHPCO: number }, ...items: Item[]) =>
  processScenario({ customer, steps: [quote(...items)] })[0];
const settle = (insuredItems: Item[], ...damages: Damage[]) =>
  processScenario({ customer: newcomer, steps: [quote(...insuredItems), claim(0, ...damages)] })[1];
const runCli = (input: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(input),
    encoding: "utf8",
  });

// Adopted readings where the specification leaves room:
// - Inside the library a rejection is a thrown Error; the CLI turns it into a non-zero
//   exit status plus a description on stderr.
// - A damage smaller than the deductible pays 0 G, never a negative payout.
// - Damage entries of one type are matched to the insured items of that type in policy order.

describe("Claim Office", () => {
  describe("policy base premium", () => {
    it("prices a sword -- 100 G", () => {
      expect(policyBasePremium([{ type: "sword" }])).toBe(100);
    });
    it("prices an amulet -- 60 G", () => {
      expect(policyBasePremium([{ type: "amulet" }])).toBe(60);
    });
    it("sums the items of a policy: sword + amulet -- 160 G", () => {
      expect(policyBasePremium([{ type: "sword" }, { type: "amulet" }])).toBe(160);
    });
    it("prices a staff -- 80 G", () => {
      expect(policyBasePremium([{ type: "staff" }])).toBe(80);
    });
    it("prices a potion -- 40 G", () => {
      expect(policyBasePremium([{ type: "potion" }])).toBe(40);
    });
    it("prices a rune -- 25 G", () => {
      expect(policyBasePremium([{ type: "rune" }])).toBe(25);
    });
    it("prices a moonstone -- 25 G", () => {
      expect(policyBasePremium([{ type: "moonstone" }])).toBe(25);
    });
    it("throws an Error for an unknown item type: broomstick", () => {
      expect(() => policyBasePremium([{ type: "broomstick" }])).toThrow(Error);
    });
    it("offers 3 runes as a building block -- 60 G", () => {
      expect(
        policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }]),
      ).toBe(60);
    });
    it("offers 3 runes + 3 moonstones as two separate blocks -- 120 G", () => {
      expect(
        policyBasePremium([
          { type: "rune" },
          { type: "rune" },
          { type: "rune" },
          { type: "moonstone" },
          { type: "moonstone" },
          { type: "moonstone" },
        ]),
      ).toBe(120);
    });
  });

  describe("quote", () => {
    it("charges only the processing fee for an empty item list -- 5 G", () => {
      expect(
        processScenario({ customer: newcomer, steps: [quote()] }),
      ).toEqual([{ premium: 5 }]);
    });
    it("adds the first insurance surcharge of 10 %: plain sword, newcomer -- 115 G", () => {
      expect(
        processScenario({ customer: newcomer, steps: [quote({ type: "sword" })] }),
      ).toEqual([{ premium: 115 }]);
    });
    it("adds the 50 % curse surcharge: newcomer with a cursed steel sword, enchantment 3 -- 165 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
      expect(processScenario({ customer: newcomer, steps: [quote(cursedSword)] })).toEqual([
        { premium: 165 },
      ]);
    });
    it("adds the 30 % high-enchantment surcharge from exactly enchantment 5: sword -- 145 G", () => {
      expect(
        processScenario({ customer: newcomer, steps: [quote({ type: "sword", enchantment: 5 })] }),
      ).toEqual([{ premium: 145 }]);
    });
    it("grants the 20 % loyalty discount from exactly 2 years: sword -- 95 G", () => {
      expect(
        processScenario({ customer: { yearsWithMHPCO: 2 }, steps: [quote({ type: "sword" })] }),
      ).toEqual([{ premium: 95 }]);
    });
    it("grants the 15 % follow-up discount on the second quote: sword -- 100 G", () => {
      const sword = { type: "sword" };
      expect(processScenario({ customer: newcomer, steps: [quote(sword), quote(sword)] })).toEqual([
        { premium: 115 },
        { premium: 100 },
      ]);
    });
    it("rounds the final premium up: 7 runes, 197.5 G -- 198 G", () => {
      const sevenRunes = Array.from({ length: 7 }, () => ({ type: "rune" }));
      expect(processScenario({ customer: newcomer, steps: [quote(...sevenRunes)] })).toEqual([
        { premium: 198 },
      ]);
    });
  });

  describe("claim", () => {
    it("reimburses damage minus the 100 G deductible: regular sword, damage 500 G -- payout 400 G", () => {
      const steelSword = { type: "sword", material: "steel", enchantment: 3 };
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [quote(steelSword), claim(0, { itemType: "sword", amount: 500 })],
      });
      expect(claimResult).toMatchObject({ payout: 400 });
    });
    it("reports the cap remaining after the claim: sword, payout 400 G -- remainingCap 1600 G", () => {
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: 500 })],
      });
      expect(claimResult).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("applies the deductible once per damaged item: sword 500 G, amulet 300 G -- payout 600 G", () => {
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [
          quote({ type: "sword" }, { type: "amulet" }),
          claim(0, { itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }),
        ],
      });
      expect(claimResult).toMatchObject({ payout: 600 });
    });
    it("pays nothing for damage below the deductible: sword, damage 50 G -- payout 0 G", () => {
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: 50 })],
      });
      expect(claimResult).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("reimburses 50 % from enchantment 8: dragon sword, enchantment 8, damage 1000 G -- payout 400 G", () => {
      const dragonSword = { type: "sword", material: "dragon", enchantment: 8 };
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [quote(dragonSword), claim(0, { itemType: "sword", amount: 1000 })],
      });
      expect(claimResult).toMatchObject({ payout: 400 });
    });
    it("rounds the final payout down: sword, enchantment 9, damage 901 G, 350.5 G -- 350 G", () => {
      const [, claimResult] = processScenario({
        customer: newcomer,
        steps: [quote({ type: "sword", enchantment: 9 }), claim(0, { itemType: "sword", amount: 901 })],
      });
      expect(claimResult).toEqual({ payout: 350, remainingCap: 1650 });
    });
    it("reduces the payout to the remaining cap: sword, two claims of 1500 G -- 1400 G then 600 G, cap 600 G then 0 G", () => {
      const damage = { itemType: "sword", amount: 1500 };
      const [, firstClaim, secondClaim] = processScenario({
        customer: newcomer,
        steps: [quote({ type: "sword" }), claim(0, damage), claim(0, damage)],
      });
      expect(firstClaim).toEqual({ payout: 1400, remainingCap: 600 });
      expect(secondClaim).toEqual({ payout: 600, remainingCap: 0 });
    });
    it("throws an Error for damage to an item that is not part of the policy: amulet, only a sword insured", () => {
      const steps = [quote({ type: "sword" }), claim(0, { itemType: "amulet", amount: 200 })];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(Error);
    });
    it("throws an Error for more damages of a type than insured: two sword damages, one sword", () => {
      const damage = { itemType: "sword", amount: 200 };
      const steps = [quote({ type: "sword" }), claim(0, damage, damage)];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(Error);
    });
    it("throws an Error for a negative damage amount: -200", () => {
      const steps = [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: -200 })];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(Error);
    });
    it("throws an Error for a claim on a policy no earlier quote created", () => {
      const steps = [quote({ type: "sword" }), claim(1, { itemType: "sword", amount: 200 })];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(/policy 1/i);
    });
  });

  describe("claim-office CLI", () => {
    it("answers the schema example read from stdin with JSON on stdout -- premium 59 G, payout 100 G, remainingCap 1100 G", () => {
      const { stdout, status } = runCli({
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
      expect(stdout).not.toBe("");
      expect(JSON.parse(stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      });
      expect(status).toBe(0);
    });
    it("unknown item type: non-zero exit status, error on stderr, nothing on stdout", () => {
      const { stdout, stderr, status } = runCli({
        customer: newcomer,
        steps: [quote({ type: "sword" }), quote({ type: "broomstick" })],
      });
      expect(stderr.trim()).toBe("Unknown item type: broomstick");
      expect(stdout).toBe("");
      expect(status).not.toBe(0);
    });
  });

  describe("validation", () => {
    describe("policy base premium", () => {
      it("2 runes -- 50 G", () => {
        expect(policyBasePremium([{ type: "rune" }, { type: "rune" }])).toBe(50);
      });
      it("4 runes: no block, requires exactly 3 -- 100 G", () => {
        const fourRunes = Array.from({ length: 4 }, () => ({ type: "rune" }));
        expect(policyBasePremium(fourRunes)).toBe(100);
      });
      it("7 runes -- 175 G", () => {
        const sevenRunes = Array.from({ length: 7 }, () => ({ type: "rune" }));
        expect(policyBasePremium(sevenRunes)).toBe(175);
      });
      it("2 runes + 1 moonstone: no block of different types -- 75 G", () => {
        expect(
          policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }]),
        ).toBe(75);
      });
    });

    describe("quote", () => {
      it("cursed sword + plain amulet: curse surcharge on the sword only -- 231 G (160 + 50 + 16 + 5)", () => {
        const premium = premiumFor(newcomer, { type: "sword", cursed: true }, { type: "amulet" });
        expect(premium).toEqual({ premium: 231 });
      });
      it("cursed sword with exactly enchantment 5: both surcharges -- 195 G", () => {
        const premium = premiumFor(newcomer, { type: "sword", cursed: true, enchantment: 5 });
        expect(premium).toEqual({ premium: 195 });
      });
      it("sword with enchantment 4: no high-enchantment surcharge -- 115 G", () => {
        expect(premiumFor(newcomer, { type: "sword", enchantment: 4 })).toEqual({ premium: 115 });
      });
      it("cursed sword with enchantment 4: curse surcharge only -- 165 G", () => {
        const premium = premiumFor(newcomer, { type: "sword", cursed: true, enchantment: 4 });
        expect(premium).toEqual({ premium: 165 });
      });
      it("customer with 1 year: no loyalty discount -- 115 G", () => {
        expect(premiumFor({ yearsWithMHPCO: 1 }, { type: "sword" })).toEqual({ premium: 115 });
      });
      it("long-standing customer's second contract: cursed sword, enchantment 7, 3 years -- 160 G", () => {
        const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
        const [, secondQuote] = processScenario({
          customer: { yearsWithMHPCO: 3 },
          steps: [quote({ type: "potion" }), quote(cursedSword)],
        });
        expect(secondQuote).toEqual({ premium: 160 });
      });
      it("third contract still receives the follow-up discount: sword -- 100 G", () => {
        const sword = { type: "sword" };
        const [, , thirdQuote] = processScenario({
          customer: newcomer,
          steps: [quote(sword), quote(sword), quote(sword)],
        });
        expect(thirdQuote).toEqual({ premium: 100 });
      });
      it("an exact whole premium is not rounded up by fraction drift: 11 swords -- 1215 G", () => {
        const elevenSwords = Array.from({ length: 11 }, () => ({ type: "sword" }));
        expect(premiumFor(newcomer, ...elevenSwords)).toEqual({ premium: 1215 });
      });
      it("unknown item type in a quote throws an Error: broomstick", () => {
        expect(() => premiumFor(newcomer, { type: "broomstick" })).toThrow(/broomstick/);
      });
    });

    describe("claim", () => {
      it("damage to a rune: damage 200 G -- payout 100 G", () => {
        const result = settle([{ type: "rune" }], { itemType: "rune", amount: 200 });
        expect(result).toMatchObject({ payout: 100 });
      });
      it("dragon sword, enchantment 9, damage 1000 G: 50 % rule wins -- payout 400 G", () => {
        const dragonSword = { type: "sword", material: "dragon", enchantment: 9 };
        const result = settle([dragonSword], { itemType: "sword", amount: 1000 });
        expect(result).toMatchObject({ payout: 400 });
      });
      it("dragon sword, enchantment 5, damage 800 G -- payout 700 G", () => {
        const dragonSword = { type: "sword", material: "dragon", enchantment: 5 };
        const result = settle([dragonSword], { itemType: "sword", amount: 800 });
        expect(result).toMatchObject({ payout: 700 });
      });
      it("steel sword, enchantment 9, damage 1000 G -- payout 400 G", () => {
        const steelSword = { type: "sword", material: "steel", enchantment: 9 };
        const result = settle([steelSword], { itemType: "sword", amount: 1000 });
        expect(result).toMatchObject({ payout: 400 });
      });
      it("steel sword, enchantment 7, damage 1000 G: no 50 % rule -- payout 900 G", () => {
        const steelSword = { type: "sword", material: "steel", enchantment: 7 };
        const result = settle([steelSword], { itemType: "sword", amount: 1000 });
        expect(result).toMatchObject({ payout: 900 });
      });
      it("two swords: both damages carry their own deductible, cap 4000 G -- payout 800 G, remainingCap 3200 G", () => {
        const damage = { itemType: "sword", amount: 500 };
        const result = settle([{ type: "sword" }, { type: "sword" }], damage, damage);
        expect(result).toEqual({ payout: 800, remainingCap: 3200 });
      });
      it("matches damages of one type to the insured items in policy order: swords with enchantment 9 and 3, damage 1000 G each -- payout 1300 G", () => {
        const damage = { itemType: "sword", amount: 1000 };
        const swords = [
          { type: "sword", enchantment: 9 },
          { type: "sword", enchantment: 3 },
        ];
        expect(settle(swords, damage, damage)).toMatchObject({ payout: 1300 });
        expect(settle(swords, damage)).toMatchObject({ payout: 400 });
      });
      it("sword + amulet: cap 3200 G", () => {
        const result = settle(
          [{ type: "sword" }, { type: "amulet" }],
          { itemType: "sword", amount: 100 },
        );
        expect(result).toEqual({ payout: 0, remainingCap: 3200 });
      });
      it("cursed sword: cap 2000 G, unaffected by premium modifiers", () => {
        const result = settle([{ type: "sword", cursed: true }], { itemType: "sword", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 2000 });
      });
      it("sword + 3 runes: cap 3500 G, unaffected by the block discount", () => {
        const result = settle(
          [{ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }],
          { itemType: "sword", amount: 100 },
        );
        expect(result).toEqual({ payout: 0, remainingCap: 3500 });
      });
      it("amulet: cap 1200 G", () => {
        const result = settle([{ type: "amulet" }], { itemType: "amulet", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 1200 });
      });
      it("staff: cap 1600 G", () => {
        const result = settle([{ type: "staff" }], { itemType: "staff", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 1600 });
      });
      it("potion: cap 800 G", () => {
        const result = settle([{ type: "potion" }], { itemType: "potion", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 800 });
      });
      it("rune: cap 500 G", () => {
        const result = settle([{ type: "rune" }], { itemType: "rune", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 500 });
      });
      it("moonstone: cap 500 G", () => {
        const result = settle([{ type: "moonstone" }], { itemType: "moonstone", amount: 100 });
        expect(result).toEqual({ payout: 0, remainingCap: 500 });
      });
      it("policies keep separate caps and are addressed by step index, not quote count", () => {
        const swordDamage = { itemType: "sword", amount: 500 };
        const results = processScenario({
          customer: newcomer,
          steps: [
            quote({ type: "sword" }),
            claim(0, swordDamage),
            quote({ type: "amulet" }),
            claim(2, { itemType: "amulet", amount: 300 }),
            claim(0, swordDamage),
          ],
        });
        expect(results).toEqual([
          { premium: 115 },
          { payout: 400, remainingCap: 1600 },
          { premium: 62 },
          { payout: 200, remainingCap: 1000 },
          { payout: 400, remainingCap: 1200 },
        ]);
      });
      it("damage to an item of unknown type throws an Error", () => {
        expect(() => settle([{ type: "sword" }], { itemType: "broomstick", amount: 200 })).toThrow(
          /broomstick/,
        );
      });
    });

    describe("claim-office CLI", () => {
      it("damage to an uninsured item: non-zero exit status, error on stderr", () => {
        const { stdout, stderr, status } = runCli({
          customer: newcomer,
          steps: [quote({ type: "sword" }), claim(0, { itemType: "amulet", amount: 200 })],
        });
        expect(stderr).toMatch(/amulet/);
        expect(stdout).toBe("");
        expect(status).not.toBe(0);
      });
      it("more damages than insured items: non-zero exit status, error on stderr", () => {
        const damage = { itemType: "sword", amount: 200 };
        const { stdout, stderr, status } = runCli({
          customer: newcomer,
          steps: [quote({ type: "sword" }), claim(0, damage, damage)],
        });
        expect(stderr).toMatch(/sword/);
        expect(stdout).toBe("");
        expect(status).not.toBe(0);
      });
      it("negative damage amount: non-zero exit status, error on stderr", () => {
        const { stdout, stderr, status } = runCli({
          customer: newcomer,
          steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: -200 })],
        });
        expect(stderr).toMatch(/-200/);
        expect(stdout).toBe("");
        expect(status).not.toBe(0);
      });
    });
  });
});
