import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { type Damage, type Item, type Scenario, runScenario } from "./claim-office.js";

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };

const ONE_OF_EACH_TYPE: Item[] = [
  { type: "sword" },
  { type: "amulet" },
  { type: "staff" },
  { type: "potion" },
  { type: "rune" },
  { type: "moonstone" },
];

const quote = (...items: Item[]) => ({ op: "quote" as const, items });

const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "fire", damages },
});

const premiumOf = (items: Item[], customer = NEW_CUSTOMER) =>
  runScenario({ customer, steps: [quote(...items)] }).results[0];

const settle = (items: Item[], ...damages: Damage[]) =>
  runScenario({ customer: NEW_CUSTOMER, steps: [quote(...items), claim(0, ...damages)] }).results[1];

const runCli = (scenario: Scenario) =>
  spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });

describe("Claim Office", () => {
  it("quotes an empty item list -- processing fee only, premium 5", () => {
    const { results } = runScenario({ customer: NEW_CUSTOMER, steps: [quote()] });

    expect(results).toEqual([{ premium: 5 }]);
  });

  it("quotes a single sword -- 100 + 10 first insurance + 5 fee = 115", () => {
    const { results } = runScenario({ customer: NEW_CUSTOMER, steps: [quote({ type: "sword" })] });

    expect(results).toEqual([{ premium: 115 }]);
  });

  it("sums the base premiums of one item of each of the six types -- 330 + 33 + 5 = 368", () => {
    const { results } = runScenario({ customer: NEW_CUSTOMER, steps: [quote(...ONE_OF_EACH_TYPE)] });

    expect(results).toEqual([{ premium: 368 }]);
  });

  it("rounds a fractional premium up -- one rune 25 + 2.5 + 5 = 32.5 -> 33", () => {
    const { results } = runScenario({ customer: NEW_CUSTOMER, steps: [quote({ type: "rune" })] });

    expect(results).toEqual([{ premium: 33 }]);
  });

  it("prices exactly three runes as a building block -- 60 + 6 + 5 = 71", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "rune" }, { type: "rune" }, { type: "rune" })],
    });

    expect(results).toEqual([{ premium: 71 }]);
  });

  it("prices exactly three moonstones as a building block -- 60 + 6 + 5 = 71", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" })],
    });

    expect(results).toEqual([{ premium: 71 }]);
  });

  it("adds a 50 % risk surcharge for a cursed item -- sword 100 + 50 + 10 + 5 = 165", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword", cursed: true })],
    });

    expect(results).toEqual([{ premium: 165 }]);
  });

  it("adds a 30 % risk surcharge from enchantment level 5 -- sword 100 + 30 + 10 + 5 = 145", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword", enchantment: 5 })],
    });

    expect(results).toEqual([{ premium: 145 }]);
  });

  it("grants a 20 % loyalty discount from 2 years with MHPCO -- sword 100 + 10 - 20 + 5 = 95", () => {
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [quote({ type: "sword" })],
    });

    expect(results).toEqual([{ premium: 95 }]);
  });

  it("grants a 15 % follow-up discount on the second quote -- sword 115, then 100 + 10 - 15 + 5 = 100", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }), quote({ type: "sword" })],
    });

    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  it("pays a damage minus the 100 deductible and reports the remaining cap -- sword 300 -> payout 200, cap 1800", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: 300 })],
    });

    expect(results[1]).toEqual({ payout: 200, remainingCap: 1800 });
  });

  it("caps a policy at twice the insurance values of all its items -- all six types, sword 300 -> payout 200, cap 6400", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote(...ONE_OF_EACH_TYPE), claim(0, { itemType: "sword", amount: 300 })],
    });

    expect(results[1]).toEqual({ payout: 200, remainingCap: 6400 });
  });

  it("subtracts the deductible for every damage entry -- sword 300 + amulet 250 -> payout 350, cap 2850", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [
        quote({ type: "sword" }, { type: "amulet" }),
        claim(0, { itemType: "sword", amount: 300 }, { itemType: "amulet", amount: 250 }),
      ],
    });

    expect(results[1]).toEqual({ payout: 350, remainingCap: 2850 });
  });

  it("reimburses 50 % from enchantment level 8 before the deductible -- sword 600 -> payout 200, cap 1800", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword", enchantment: 8 }), claim(0, { itemType: "sword", amount: 600 })],
    });

    expect(results[1]).toEqual({ payout: 200, remainingCap: 1800 });
  });

  it("rounds a fractional payout down -- enchanted sword 501 -> 150.5 -> payout 150, cap 1850", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword", enchantment: 8 }), claim(0, { itemType: "sword", amount: 501 })],
    });

    expect(results[1]).toEqual({ payout: 150, remainingCap: 1850 });
  });

  it("reimburses nothing for a damage below the deductible, without offsetting other damages (chosen reading) -- sword 50 + amulet 300 -> payout 200", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [
        quote({ type: "sword" }, { type: "amulet" }),
        claim(0, { itemType: "sword", amount: 50 }, { itemType: "amulet", amount: 300 }),
      ],
    });

    expect(results[1]).toEqual({ payout: 200, remainingCap: 3000 });
  });

  it("limits the payout to the cap of the policy -- sword 5000 -> payout 2000, cap 0", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: 5000 })],
    });

    expect(results[1]).toEqual({ payout: 2000, remainingCap: 0 });
  });

  it("lets later claims draw only on what is left of the cap -- sword 1600 twice -> payouts 1500 and 500, cap 0", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [
        quote({ type: "sword" }),
        claim(0, { itemType: "sword", amount: 1600 }),
        claim(0, { itemType: "sword", amount: 1600 }),
      ],
    });

    expect(results.slice(1)).toEqual([
      { payout: 1500, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
    ]);
  });

  it("throws an Error when a claim lists more damages of a type than the policy covers", () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [
        quote({ type: "sword" }),
        claim(0, { itemType: "sword", amount: 200 }, { itemType: "sword", amount: 300 }),
      ],
    };

    expect(() => runScenario(scenario)).toThrow(/sword/);
  });

  it("applies the nth damage of a type to the nth insured item of that type (chosen reading) -- enchanted and plain sword, 400 each -> payout 400", () => {
    const { results } = runScenario({
      customer: NEW_CUSTOMER,
      steps: [
        quote({ type: "sword", enchantment: 9 }, { type: "sword" }),
        claim(0, { itemType: "sword", amount: 400 }, { itemType: "sword", amount: 400 }),
      ],
    });

    expect(results[1]).toEqual({ payout: 400, remainingCap: 3600 });
  });

  it("throws an Error when a quote contains an unknown item type", () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }, { type: "broomstick" })],
    };

    expect(() => runScenario(scenario)).toThrow(/broomstick/);
  });

  it("throws an Error when a damage amount is negative", () => {
    const scenario: Scenario = {
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: -1 })],
    };

    expect(() => runScenario(scenario)).toThrow(/negative/);
  });

  it("CLI reads a scenario from stdin and writes the results to stdout -- schema example -> premium 59, payout 100, cap 1100", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
        claim(0, { itemType: "amulet", amount: 200 }),
      ],
    });

    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it("CLI exits non-zero with a one-line error on stderr and empty stdout for invalid input after a valid step", () => {
    const { status, stdout, stderr } = runCli({
      customer: NEW_CUSTOMER,
      steps: [quote({ type: "sword" }), quote({ type: "broomstick" })],
    });

    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/^.*broomstick.*\n$/);
  });

  describe("validation", () => {
    it("keeps a separate cap per policy, addressed by step index -- claims on steps 0 and 2 do not affect each other", () => {
      const { results } = runScenario({
        customer: NEW_CUSTOMER,
        steps: [
          quote({ type: "sword" }),
          claim(0, { itemType: "sword", amount: 1600 }),
          quote({ type: "sword" }),
          claim(2, { itemType: "sword", amount: 600 }),
          claim(0, { itemType: "sword", amount: 1100 }),
        ],
      });

      expect(results[1]).toEqual({ payout: 1500, remainingCap: 500 });
      expect(results[3]).toEqual({ payout: 500, remainingCap: 1500 });
      expect(results[4]).toEqual({ payout: 500, remainingCap: 0 });
    });

    it("quotes a single amulet -- 60 + 6 + 5 = 71", () => {
      expect(premiumOf([{ type: "amulet" }])).toEqual({ premium: 71 });
    });

    it("quotes a single staff -- 80 + 8 + 5 = 93", () => {
      expect(premiumOf([{ type: "staff" }])).toEqual({ premium: 93 });
    });

    it("quotes a single potion -- 40 + 4 + 5 = 49", () => {
      expect(premiumOf([{ type: "potion" }])).toEqual({ premium: 49 });
    });

    it("quotes a single moonstone -- 32.5 -> 33", () => {
      expect(premiumOf([{ type: "moonstone" }])).toEqual({ premium: 33 });
    });

    it("charges two runes individually -- 50 + 5 + 5 = 60", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }])).toEqual({ premium: 60 });
    });

    it("charges four runes individually -- 100 + 10 + 5 = 115", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual({ premium: 115 });
    });

    it("charges six runes individually, not as two blocks -- 150 + 15 + 5 = 170", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual({ premium: 170 });
    });

    it("does not treat two runes and a moonstone as alike -- 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toEqual({ premium: 88 });
    });

    it("prices one block of runes and one block of moonstones together -- 120 + 12 + 5 = 137", () => {
      expect(premiumOf([{ type: "rune" }, { type: "moonstone" }, { type: "rune" }, { type: "moonstone" }, { type: "rune" }, { type: "moonstone" }])).toEqual({ premium: 137 });
    });

    it("gives no block price to three swords -- 300 + 30 + 5 = 335", () => {
      expect(premiumOf([{ type: "sword" }, { type: "sword" }, { type: "sword" }])).toEqual({ premium: 335 });
    });

    it("adds both surcharges to a cursed item with enchantment 5 -- 100 + 80 + 10 + 5 = 195", () => {
      expect(premiumOf([{ type: "sword", cursed: true, enchantment: 5 }])).toEqual({ premium: 195 });
    });

    it("treats an item explicitly not cursed as not cursed -- sword 115", () => {
      expect(premiumOf([{ type: "sword", cursed: false }])).toEqual({ premium: 115 });
    });

    it("adds no surcharge at enchantment level 4 -- sword 115", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });

    it("limits an item surcharge to the affected item -- cursed sword + amulet = 160 + 50 + 16 + 5 = 231", () => {
      expect(premiumOf([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
    });

    it("bases the surcharge of a cursed rune in a block on its individual base premium (chosen reading) -- 60 + 12.5 + 6 + 5 = 83.5 -> 84", () => {
      expect(premiumOf([{ type: "rune", cursed: true }, { type: "rune" }, { type: "rune" }])).toEqual({ premium: 84 });
    });

    it("grants no loyalty discount at 1 year -- sword 115", () => {
      expect(premiumOf([{ type: "sword" }], { yearsWithMHPCO: 1 })).toEqual({ premium: 115 });
    });

    it("takes policy-wide modifiers from the block price -- three runes, 2 years = 60 + 6 - 12 + 5 = 59", () => {
      expect(premiumOf([{ type: "rune" }, { type: "rune" }, { type: "rune" }], { yearsWithMHPCO: 2 })).toEqual({ premium: 59 });
    });

    it("combines all modifiers without compounding -- cursed sword, enchantment 5, 2 years, second quote = 100 + 80 + 10 - 20 - 15 + 5 = 160", () => {
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [quote(), quote({ type: "sword", cursed: true, enchantment: 5 })],
      });

      expect(results[1]).toEqual({ premium: 160 });
    });

    it("charges only the fee for an empty follow-up quote of a loyal customer -- 5", () => {
      const { results } = runScenario({ customer: { yearsWithMHPCO: 2 }, steps: [quote(), quote()] });

      expect(results[1]).toEqual({ premium: 5 });
    });

    it("grants the same 15 % follow-up discount on a third quote after a claim -- sword 100", () => {
      const { results } = runScenario({
        customer: NEW_CUSTOMER,
        steps: [
          quote({ type: "sword" }),
          claim(0, { itemType: "sword", amount: 300 }),
          quote({ type: "sword" }),
          quote({ type: "sword" }),
        ],
      });

      expect(results[2]).toEqual({ premium: 100 });
      expect(results[3]).toEqual({ premium: 100 });
    });

    it("caps a sword policy at 2000", () => {
      expect(settle([{ type: "sword" }], { itemType: "sword", amount: 0 })).toEqual({ payout: 0, remainingCap: 2000 });
    });

    it("caps an amulet policy at 1200", () => {
      expect(settle([{ type: "amulet" }], { itemType: "amulet", amount: 0 })).toEqual({ payout: 0, remainingCap: 1200 });
    });

    it("caps a staff policy at 1600", () => {
      expect(settle([{ type: "staff" }], { itemType: "staff", amount: 0 })).toEqual({ payout: 0, remainingCap: 1600 });
    });

    it("caps a potion policy at 800", () => {
      expect(settle([{ type: "potion" }], { itemType: "potion", amount: 0 })).toEqual({ payout: 0, remainingCap: 800 });
    });

    it("caps a rune policy at 500", () => {
      expect(settle([{ type: "rune" }], { itemType: "rune", amount: 0 })).toEqual({ payout: 0, remainingCap: 500 });
    });

    it("caps a moonstone policy at 500", () => {
      expect(settle([{ type: "moonstone" }], { itemType: "moonstone", amount: 0 })).toEqual({ payout: 0, remainingCap: 500 });
    });

    it("counts several items of one type with their full insurance value -- two swords, cap 4000", () => {
      expect(settle([{ type: "sword" }, { type: "sword" }], { itemType: "sword", amount: 0 })).toEqual({ payout: 0, remainingCap: 4000 });
    });

    it("ignores the block price for the cap -- three runes, cap 1500", () => {
      expect(settle([{ type: "rune" }, { type: "rune" }, { type: "rune" }], { itemType: "rune", amount: 0 })).toEqual({ payout: 0, remainingCap: 1500 });
    });

    it("ignores surcharges and discounts for the cap -- cursed enchanted sword, loyal customer, cap 2000", () => {
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [
          quote({ type: "sword", cursed: true, enchantment: 5 }),
          claim(0, { itemType: "sword", amount: 0 }),
        ],
      });

      expect(results[1]).toEqual({ payout: 0, remainingCap: 2000 });
    });

    it("reimburses fully at enchantment level 7 -- sword 600 -> payout 500", () => {
      expect(settle([{ type: "sword", enchantment: 7 }], { itemType: "sword", amount: 600 })).toEqual({ payout: 500, remainingCap: 1500 });
    });

    it("reimburses dragon material fully -- dragon sword, enchantment 7, 600 -> payout 500", () => {
      expect(settle([{ type: "sword", material: "dragon", enchantment: 7 }], { itemType: "sword", amount: 600 })).toEqual({ payout: 500, remainingCap: 1500 });
    });

    it("prefers the 50 % clause over dragon material -- dragon sword, enchantment 8, 600 -> payout 200", () => {
      expect(settle([{ type: "sword", material: "dragon", enchantment: 8 }], { itemType: "sword", amount: 600 })).toEqual({ payout: 200, remainingCap: 1800 });
    });

    it("reimburses component damage fully -- rune 200 -> payout 100, cap 400", () => {
      expect(settle([{ type: "rune" }], { itemType: "rune", amount: 200 })).toEqual({ payout: 100, remainingCap: 400 });
    });

    it("rounds only the final payout -- two enchanted swords, 501 each -> 150.5 + 150.5 = 301", () => {
      expect(settle([{ type: "sword", enchantment: 8 }, { type: "sword", enchantment: 8 }], { itemType: "sword", amount: 501 }, { itemType: "sword", amount: 501 })).toEqual({ payout: 301, remainingCap: 3699 });
    });

    it("pays nothing once the cap is exhausted -- payout 0, cap 0", () => {
      const { results } = runScenario({
        customer: NEW_CUSTOMER,
        steps: [
          quote({ type: "sword" }),
          claim(0, { itemType: "sword", amount: 5000 }),
          claim(0, { itemType: "sword", amount: 300 }),
        ],
      });

      expect(results[2]).toEqual({ payout: 0, remainingCap: 0 });
    });

    it("accepts a damage amount of zero -- payout 0, cap 2000", () => {
      expect(settle([{ type: "sword" }], { itemType: "sword", amount: 0 })).toEqual({ payout: 0, remainingCap: 2000 });
    });

    it("throws an Error when a damaged item type is not covered by the policy", () => {
      expect(() => settle([{ type: "sword" }], { itemType: "amulet", amount: 200 })).toThrow(/amulet/);
    });

    it("throws an Error when a damaged item type is unknown", () => {
      expect(() => settle([{ type: "sword" }], { itemType: "broomstick", amount: 200 })).toThrow(/broomstick/);
    });

    it("throws an Error when an unknown item type is named like a built-in object property", () => {
      expect(() => premiumOf([{ type: "constructor" }])).toThrow(/constructor/);
    });

    it("throws an Error when a claim refers to a step that created no policy (chosen reading)", () => {
      const scenario: Scenario = {
        customer: NEW_CUSTOMER,
        steps: [quote({ type: "sword" }), claim(1, { itemType: "sword", amount: 200 })],
      };

      expect(() => runScenario(scenario)).toThrow(/no policy/);
    });

    it("throws an Error when an invalid claim also contains valid damages", () => {
      expect(() => settle([{ type: "sword" }, { type: "amulet" }], { itemType: "sword", amount: 200 }, { itemType: "amulet", amount: -5 })).toThrow(/negative/);
    });

  });
});
