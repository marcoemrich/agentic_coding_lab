import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";
import type { ClaimStep, Damage, Item, QuoteStep } from "./scenario";

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };

function quote(...items: Item[]): QuoteStep {
  return { op: "quote", items };
}

function claim(policy: number, ...damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function claimOn(items: Item[], ...damages: Damage[]) {
  const steps = [quote(...items), claim(0, ...damages)];
  return processScenario({ customer: NEW_CUSTOMER, steps })[1];
}

function runCli(scenario: unknown) {
  return spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
}

function premiumOf(...items: Item[]) {
  return processScenario({ customer: NEW_CUSTOMER, steps: [quote(...items)] });
}

describe("MHPCO claim office", () => {
  it("quotes an empty item list at the processing fee only -- 5 G", () => {
    expect(premiumOf()).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword with first-insurance surcharge and fee -- 100 + 10 + 5 = 115 G", () => {
    expect(premiumOf({ type: "sword" })).toEqual([{ premium: 115 }]);
  });
  it("quotes an amulet at base premium 60 G -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf({ type: "amulet" })).toEqual([{ premium: 71 }]);
  });
  it("quotes a staff at base premium 80 G -- 80 + 8 + 5 = 93 G", () => {
    expect(premiumOf({ type: "staff" })).toEqual([{ premium: 93 }]);
  });
  it("quotes a potion at base premium 40 G -- 40 + 4 + 5 = 49 G", () => {
    expect(premiumOf({ type: "potion" })).toEqual([{ premium: 49 }]);
  });
  it("quotes a rune at base premium 25 G, premium rounded up -- 32.5 -> 33 G", () => {
    expect(premiumOf({ type: "rune" })).toEqual([{ premium: 33 }]);
  });
  it("quotes a moonstone at base premium 25 G, premium rounded up -- 32.5 -> 33 G", () => {
    expect(premiumOf({ type: "moonstone" })).toEqual([{ premium: 33 }]);
  });
  it("sums the base premiums of all items -- sword + amulet: 160 + 16 + 5 = 181 G", () => {
    expect(premiumOf({ type: "sword" }, { type: "amulet" })).toEqual([{ premium: 181 }]);
  });
  it("charges exactly three runes the block price -- 60 + 6 + 5 = 71 G", () => {
    const rune = { type: "rune" };
    expect(premiumOf(rune, rune, rune)).toEqual([{ premium: 71 }]);
  });
  it("charges exactly three moonstones the block price -- 60 + 6 + 5 = 71 G", () => {
    const moonstone = { type: "moonstone" };
    expect(premiumOf(moonstone, moonstone, moonstone)).toEqual([{ premium: 71 }]);
  });
  it("adds a 50 % risk surcharge for a cursed item -- sword: 100 + 50 + 10 + 5 = 165 G", () => {
    expect(premiumOf({ type: "sword", cursed: true })).toEqual([{ premium: 165 }]);
  });
  it("adds a 30 % risk surcharge at enchantment 5 -- sword: 100 + 30 + 10 + 5 = 145 G", () => {
    expect(premiumOf({ type: "sword", enchantment: 5 })).toEqual([{ premium: 145 }]);
  });
  it("grants 20 % loyalty discount at 2 years -- sword: 100 + 10 - 20 + 5 = 95 G", () => {
    const scenario = { customer: { yearsWithMHPCO: 2 }, steps: [quote({ type: "sword" })] };
    expect(processScenario(scenario)).toEqual([{ premium: 95 }]);
  });
  it("grants 15 % follow-up discount on the second quote -- sword: 100 + 10 - 15 + 5 = 100 G", () => {
    const steps = [quote({ type: "sword" }), quote({ type: "sword" })];
    expect(processScenario({ customer: NEW_CUSTOMER, steps })).toEqual([
      { premium: 115 },
      { premium: 100 },
    ]);
  });
  it("pays a damage minus the 100 G deductible and reports the remaining cap -- amulet 200: payout 100, cap 1100", () => {
    expect(claimOn([{ type: "amulet" }], { itemType: "amulet", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 1100,
    });
  });
  it("caps a sword policy at twice its insurance value 1000 G -- damage 200: payout 100, cap 1900", () => {
    expect(claimOn([{ type: "sword" }], { itemType: "sword", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 1900,
    });
  });
  it("caps a staff policy at twice its insurance value 800 G -- damage 200: payout 100, cap 1500", () => {
    expect(claimOn([{ type: "staff" }], { itemType: "staff", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 1500,
    });
  });
  it("caps a potion policy at twice its insurance value 400 G -- damage 200: payout 100, cap 700", () => {
    expect(claimOn([{ type: "potion" }], { itemType: "potion", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 700,
    });
  });
  it("caps a rune policy at twice its insurance value 250 G -- damage 200: payout 100, cap 400", () => {
    expect(claimOn([{ type: "rune" }], { itemType: "rune", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("caps a moonstone policy at twice its insurance value 250 G -- damage 200: payout 100, cap 400", () => {
    expect(claimOn([{ type: "moonstone" }], { itemType: "moonstone", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("sums the insurance values of all items, same type each in full -- two swords + amulet, damage 200: cap 5100", () => {
    const items = [{ type: "sword" }, { type: "sword" }, { type: "amulet" }];
    expect(claimOn(items, { itemType: "sword", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 5100,
    });
  });
  it("sums the reimbursements with one deductible per damage entry -- sword 300 + amulet 200: payout 300", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    const damages = [
      { itemType: "sword", amount: 300 },
      { itemType: "amulet", amount: 200 },
    ];
    expect(claimOn(items, ...damages)).toEqual({ payout: 300, remainingCap: 2900 });
  });
  it("reimburses 50 % at enchantment 8 before the deductible -- sword 500: 250 - 100 = 150", () => {
    const items = [{ type: "sword", enchantment: 8 }];
    expect(claimOn(items, { itemType: "sword", amount: 500 })).toEqual({
      payout: 150,
      remainingCap: 1850,
    });
  });
  it("assigns the nth damage of a type to the nth insured item of that type (chosen reading) -- swords ench 8 + plain, 500 + 500: 150 + 400 = 550", () => {
    const items = [{ type: "sword", enchantment: 8 }, { type: "sword" }];
    const damage = { itemType: "sword", amount: 500 };
    expect(claimOn(items, damage, damage)).toEqual({ payout: 550, remainingCap: 3450 });
  });
  it("reimburses 0 G, never a negative amount, for a damage below the deductible (chosen reading) -- amulet 50 + sword 300: payout 200", () => {
    const items = [{ type: "amulet" }, { type: "sword" }];
    const damages = [
      { itemType: "amulet", amount: 50 },
      { itemType: "sword", amount: 300 },
    ];
    expect(claimOn(items, ...damages)).toEqual({ payout: 200, remainingCap: 3000 });
  });
  it("rounds the payout down -- sword enchantment 8, 301: 50.5 -> 50 G", () => {
    const items = [{ type: "sword", enchantment: 8 }];
    expect(claimOn(items, { itemType: "sword", amount: 301 })).toEqual({
      payout: 50,
      remainingCap: 1950,
    });
  });
  it("limits a payout to the cap -- potion 1000: payout 800, cap 0", () => {
    expect(claimOn([{ type: "potion" }], { itemType: "potion", amount: 1000 })).toEqual({
      payout: 800,
      remainingCap: 0,
    });
  });
  it("lets later claims draw only on the remaining cap -- potion 600 then 600: payouts 500, 300; cap 0", () => {
    const damage = { itemType: "potion", amount: 600 };
    const steps = [quote({ type: "potion" }), claim(0, damage), claim(0, damage)];
    expect(processScenario({ customer: NEW_CUSTOMER, steps }).slice(1)).toEqual([
      { payout: 500, remainingCap: 300 },
      { payout: 300, remainingCap: 0 },
    ]);
  });
  it("refers to policies by step index and keeps caps separate -- quote, claim, quote, claim on 0 and 2", () => {
    const steps = [
      quote({ type: "amulet" }),
      claim(0, { itemType: "amulet", amount: 200 }),
      quote({ type: "sword" }),
      claim(0, { itemType: "amulet", amount: 200 }),
      claim(2, { itemType: "sword", amount: 200 }),
    ];
    expect(processScenario({ customer: NEW_CUSTOMER, steps })).toEqual([
      { premium: 71 },
      { payout: 100, remainingCap: 1100 },
      { premium: 100 },
      { payout: 100, remainingCap: 1000 },
      { payout: 100, remainingCap: 1900 },
    ]);
  });
  it("throws an Error for a quote with an unknown item type", () => {
    expect(() => premiumOf({ type: "sword" }, { type: "broomstick" })).toThrow(Error);
  });
  it("throws an Error for a damage to an item type the policy does not cover", () => {
    const damage = { itemType: "sword", amount: 200 };
    expect(() => claimOn([{ type: "amulet" }], damage)).toThrow(Error);
  });
  it("throws an Error for a negative damage amount", () => {
    const damage = { itemType: "amulet", amount: -1 };
    expect(() => claimOn([{ type: "amulet" }], damage)).toThrow(Error);
  });
  it("throws an Error for a claim whose policy is not an earlier quote step (chosen reading)", () => {
    const steps = [quote({ type: "sword" }), claim(2), quote({ type: "sword" })];
    expect(() => processScenario({ customer: NEW_CUSTOMER, steps })).toThrow(Error);
  });
  it("CLI reads a scenario from stdin and writes the results JSON to stdout -- schema example: premium 59, payout 100, cap 1100", () => {
    const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
    const steps = [quote(amulet), claim(0, { itemType: "amulet", amount: 200 })];
    const { status, stdout } = runCli({ customer: { yearsWithMHPCO: 5 }, steps });
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
    expect(status).toBe(0);
  });
  it("CLI exits non-zero, describes the error on stderr and writes nothing to stdout for invalid input after a valid step", () => {
    const steps = [quote({ type: "sword" }), quote({ type: "broomstick" })];
    const { status, stdout, stderr } = runCli({ customer: NEW_CUSTOMER, steps });
    expect(status).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toBe("Unknown item type: broomstick\n");
  });

  describe("validation", () => {
    it("charges two runes individually -- 50 + 5 + 5 = 60 G", () => {
      const rune = { type: "rune" };
      expect(premiumOf(rune, rune)).toEqual([{ premium: 60 }]);
    });
    it("charges four runes individually -- 100 + 10 + 5 = 115 G", () => {
      const rune = { type: "rune" };
      expect(premiumOf(rune, rune, rune, rune)).toEqual([{ premium: 115 }]);
    });
    it("charges six runes individually, no two blocks -- 150 + 15 + 5 = 170 G", () => {
      const rune = { type: "rune" };
      expect(premiumOf(rune, rune, rune, rune, rune, rune)).toEqual([{ premium: 170 }]);
    });
    it("never treats runes and moonstones as alike -- 2 runes + 1 moonstone: 75 + 7.5 + 5 -> 88 G", () => {
      const rune = { type: "rune" };
      expect(premiumOf(rune, rune, { type: "moonstone" })).toEqual([{ premium: 88 }]);
    });
    it("combines one block of runes and one block of moonstones -- 120 + 12 + 5 = 137 G", () => {
      const rune = { type: "rune" };
      const moonstone = { type: "moonstone" };
      expect(premiumOf(rune, moonstone, rune, moonstone, rune, moonstone)).toEqual([
        { premium: 137 },
      ]);
    });
    it("adds both item surcharges to one item -- cursed sword enchantment 5: 100 + 80 + 10 + 5 = 195 G", () => {
      expect(premiumOf({ type: "sword", cursed: true, enchantment: 5 })).toEqual([{ premium: 195 }]);
    });
    it("adds no enchantment surcharge at enchantment 4 -- 115 G", () => {
      expect(premiumOf({ type: "sword", enchantment: 4 })).toEqual([{ premium: 115 }]);
    });
    it("adds no risk surcharge for cursed false -- 115 G", () => {
      expect(premiumOf({ type: "sword", cursed: false })).toEqual([{ premium: 115 }]);
    });
    it("applies item surcharges to the affected item only -- cursed sword + amulet: 160 + 50 + 16 + 5 = 231 G", () => {
      expect(premiumOf({ type: "sword", cursed: true }, { type: "amulet" })).toEqual([
        { premium: 231 },
      ]);
    });
    it("takes a component's surcharge from its individual base premium within a block (chosen reading) -- 3 runes, one cursed: 60 + 12.5 + 6 + 5 -> 84 G", () => {
      const rune = { type: "rune" };
      expect(premiumOf(rune, rune, { type: "rune", cursed: true })).toEqual([{ premium: 84 }]);
    });
    it("grants no loyalty discount at 1 year -- 115 G", () => {
      const scenario = { customer: { yearsWithMHPCO: 1 }, steps: [quote({ type: "sword" })] };
      expect(processScenario(scenario)).toEqual([{ premium: 115 }]);
    });
    it("combines all modifiers without compounding -- 5 years, second quote, cursed sword enchantment 5: 100 + 80 + 10 - 20 - 15 + 5 = 160 G", () => {
      const steps = [quote(), quote({ type: "sword", cursed: true, enchantment: 5 })];
      expect(processScenario({ customer: { yearsWithMHPCO: 5 }, steps })[1]).toEqual({
        premium: 160,
      });
    });
    it("grants the follow-up discount on the third quote too -- sword: 100 G", () => {
      const steps = [quote({ type: "sword" }), quote({ type: "sword" }), quote({ type: "sword" })];
      expect(processScenario({ customer: NEW_CUSTOMER, steps })[2]).toEqual({ premium: 100 });
    });
    it("charges only the fee for an empty follow-up quote of a loyal customer -- 5 G", () => {
      const steps = [quote({ type: "sword" }), quote()];
      expect(processScenario({ customer: { yearsWithMHPCO: 5 }, steps })[1]).toEqual({ premium: 5 });
    });
    it("keeps the full reimbursement at enchantment 7 -- sword 500: 400", () => {
      const items = [{ type: "sword", enchantment: 7 }];
      expect(claimOn(items, { itemType: "sword", amount: 500 })).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });
    it("reimburses dragon material fully -- sword 500: 400", () => {
      const items = [{ type: "sword", material: "dragon" }];
      expect(claimOn(items, { itemType: "sword", amount: 500 })).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });
    it("gives the 50 % clause precedence over dragon material -- sword enchantment 8 dragon 500: 150", () => {
      const items = [{ type: "sword", material: "dragon", enchantment: 8 }];
      expect(claimOn(items, { itemType: "sword", amount: 500 })).toEqual({
        payout: 150,
        remainingCap: 1850,
      });
    });
    it("reimburses 50 % for a component with enchantment 8 -- rune 300: 50", () => {
      const items = [{ type: "rune", enchantment: 8 }];
      expect(claimOn(items, { itemType: "rune", amount: 300 })).toEqual({
        payout: 50,
        remainingCap: 450,
      });
    });
    it("rounds only the claim total, not each damage -- two swords enchantment 8, 301 + 301: 101 G", () => {
      const sword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 301 };
      expect(claimOn([sword, sword], damage, damage)).toEqual({ payout: 101, remainingCap: 3899 });
    });
    it("ignores surcharges, discounts and block price in the cap -- 3 runes, one cursed, 5 years, damage 200: cap 1400", () => {
      const rune = { type: "rune" };
      const steps = [
        quote(rune, rune, { type: "rune", cursed: true }),
        claim(0, { itemType: "rune", amount: 200 }),
      ];
      expect(processScenario({ customer: { yearsWithMHPCO: 5 }, steps })[1]).toEqual({
        payout: 100,
        remainingCap: 1400,
      });
    });
    it("limits the sum of several damages to the cap -- 2 potions 1500 + 1500: payout 1600, cap 0", () => {
      const potion = { type: "potion" };
      const damage = { itemType: "potion", amount: 1500 };
      expect(claimOn([potion, potion], damage, damage)).toEqual({ payout: 1600, remainingCap: 0 });
    });
    it("pays 0 G once the cap is exhausted -- cap 0", () => {
      const damage = { itemType: "potion", amount: 1000 };
      const steps = [quote({ type: "potion" }), claim(0, damage), claim(0, damage)];
      expect(processScenario({ customer: NEW_CUSTOMER, steps })[2]).toEqual({
        payout: 0,
        remainingCap: 0,
      });
    });
    it("throws an Error for a damage with an unknown item type", () => {
      const damage = { itemType: "broomstick", amount: 200 };
      expect(() => claimOn([{ type: "sword" }], damage)).toThrow(Error);
    });
    it("treats inherited object property names as unknown item types -- toString", () => {
      expect(() => premiumOf({ type: "toString" })).toThrow(Error);
    });
    it("throws an Error for more damages of a type than insured items of that type", () => {
      const damage = { itemType: "sword", amount: 200 };
      expect(() => claimOn([{ type: "sword" }], damage, damage)).toThrow(Error);
    });
  });
});
