import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";
import type { ClaimStep, Damage, QuoteStep } from "./claim-office.js";

function quote(...items: QuoteStep["items"]): QuoteStep {
  return { op: "quote", items };
}

function premiumFor(...items: QuoteStep["items"]) {
  return processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [quote(...items)] });
}

function claim(policy: number, ...damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function claimResultFor(items: QuoteStep["items"], ...damages: Damage[]) {
  const [, claimResult] = processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [quote(...items), claim(0, ...damages)],
  });
  return claimResult;
}

function runCli(stdin: string) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: stdin,
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

describe("Claim Office", () => {
  // Quote: catalogue and base premium
  it("quotes an empty item list -- processing fee only, premium 5", () => {
    const results = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [] }],
    });

    expect(results).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword -- 100 base + 10 first insurance + 5 fee = 115", () => {
    expect(premiumFor({ type: "sword" })).toEqual([{ premium: 115 }]);
  });
  it("quotes an amulet -- 60 + 6 + 5 = 71", () => {
    expect(premiumFor({ type: "amulet" })).toEqual([{ premium: 71 }]);
  });
  it("quotes a staff -- 80 + 8 + 5 = 93", () => {
    expect(premiumFor({ type: "staff" })).toEqual([{ premium: 93 }]);
  });
  it("quotes a potion -- 40 + 4 + 5 = 49", () => {
    expect(premiumFor({ type: "potion" })).toEqual([{ premium: 49 }]);
  });
  it("quotes a rune, rounding the premium up -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumFor({ type: "rune" })).toEqual([{ premium: 33 }]);
  });
  it("quotes a moonstone -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumFor({ type: "moonstone" })).toEqual([{ premium: 33 }]);
  });
  it("sums the base premiums of several items -- sword + amulet: 160 + 16 + 5 = 181", () => {
    expect(premiumFor({ type: "sword" }, { type: "amulet" })).toEqual([{ premium: 181 }]);
  });

  // Quote: building blocks
  it("charges the block price for exactly three runes -- 60 + 6 + 5 = 71", () => {
    const rune = { type: "rune" };

    expect(premiumFor(rune, rune, rune)).toEqual([{ premium: 71 }]);
  });
  it("charges the block price for exactly three moonstones -- 60 + 6 + 5 = 71", () => {
    const moonstone = { type: "moonstone" };

    expect(premiumFor(moonstone, moonstone, moonstone)).toEqual([{ premium: 71 }]);
  });

  // Quote: surcharges and discounts
  it("adds the 50 % risk surcharge for a cursed sword -- 100 + 50 + 10 + 5 = 165", () => {
    expect(premiumFor({ type: "sword", cursed: true })).toEqual([{ premium: 165 }]);
  });
  it("adds the 30 % risk surcharge for a sword with enchantment 5 -- 100 + 30 + 10 + 5 = 145", () => {
    expect(premiumFor({ type: "sword", enchantment: 5 })).toEqual([{ premium: 145 }]);
  });
  it("grants the 20 % loyalty discount at 2 years with MHPCO -- sword: 100 - 20 + 10 + 5 = 95", () => {
    const results = processScenario({
      customer: { yearsWithMHPCO: 2 },
      steps: [quote({ type: "sword" })],
    });

    expect(results).toEqual([{ premium: 95 }]);
  });
  it("grants the 15 % follow-up discount on the second quote -- sword: 100 - 15 + 10 + 5 = 100", () => {
    const results = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), quote({ type: "sword" })],
    });

    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  // Quote: invalid input (reading: the scenario throws an Error naming the problem)
  it("throws an Error naming the type when a quote contains an unknown item type", () => {
    expect(() => premiumFor({ type: "sword" }, { type: "broomstick" })).toThrow(
      "Unknown item type: broomstick",
    );
  });

  // Claim: reimbursement
  it("pays a sword damage of 500 minus the 100 deductible -- payout 400, remaining cap 1600", () => {
    const result = claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 500 });

    expect(result).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("pays an amulet damage from the amulet's own cap of 1200 -- damage 200: payout 100, remaining cap 1100", () => {
    const result = claimResultFor([{ type: "amulet" }], { itemType: "amulet", amount: 200 });

    expect(result).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("sums the damages, subtracting the deductible per entry -- sword 500 + amulet 200: 400 + 100 = 500, remaining cap 2700", () => {
    const result = claimResultFor(
      [{ type: "sword" }, { type: "amulet" }],
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 200 },
    );

    expect(result).toEqual({ payout: 500, remainingCap: 2700 });
  });
  it("never reimburses less than 0 for a damage below the deductible (reading) -- damage 50: payout 0, remaining cap 2000", () => {
    const result = claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 50 });

    expect(result).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("reimburses 50 % at enchantment 8 before the deductible -- damage 500: 250 - 100 = 150, remaining cap 1850", () => {
    const result = claimResultFor([{ type: "sword", enchantment: 8 }], {
      itemType: "sword",
      amount: 500,
    });

    expect(result).toEqual({ payout: 150, remainingCap: 1850 });
  });
  it("rounds the payout down -- enchantment 8, damage 301: 150.5 - 100 = 50.5 -> 50, remaining cap 1950", () => {
    const result = claimResultFor([{ type: "sword", enchantment: 8 }], {
      itemType: "sword",
      amount: 301,
    });

    expect(result).toEqual({ payout: 50, remainingCap: 1950 });
  });
  it("assesses the n-th damage of a type against the n-th insured item of that type (reading) -- enchantment 8 sword + plain sword, 500 each: 150 + 400 = 550, remaining cap 3450", () => {
    const result = claimResultFor(
      [{ type: "sword", enchantment: 8 }, { type: "sword" }],
      { itemType: "sword", amount: 500 },
      { itemType: "sword", amount: 500 },
    );

    expect(result).toEqual({ payout: 550, remainingCap: 3450 });
  });

  // Claim: policy cap
  it("limits the payout to the cap -- sword damage 2500: payout 2000, remaining cap 0", () => {
    const result = claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 2500 });

    expect(result).toEqual({ payout: 2000, remainingCap: 0 });
  });
  it("lets later claims draw only on what is left of the cap -- 1500 then 1500: 1400/600, then 600/0", () => {
    const damage = { itemType: "sword", amount: 1500 };

    const [, firstClaim, secondClaim] = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "sword" }), claim(0, damage), claim(0, damage)],
    });

    expect(firstClaim).toEqual({ payout: 1400, remainingCap: 600 });
    expect(secondClaim).toEqual({ payout: 600, remainingCap: 0 });
  });

  // Claim: invalid input
  it("throws an Error when a damaged item type is not covered by the policy", () => {
    expect(() =>
      claimResultFor([{ type: "sword" }], { itemType: "amulet", amount: 200 }),
    ).toThrow("Damage not covered by the policy: amulet");
  });
  it("throws an Error when a damage amount is negative", () => {
    expect(() => claimResultFor([{ type: "sword" }], { itemType: "sword", amount: -1 })).toThrow(
      "Negative damage amount: -1",
    );
  });
  it("throws an Error when a claim refers to a step that created no policy (reading)", () => {
    expect(() =>
      processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [quote({ type: "sword" }), claim(1, { itemType: "sword", amount: 200 })],
      }),
    ).toThrow("No policy was created by step 1");
  });

  // CLI
  it("CLI reads a scenario from stdin and writes the results to stdout with exit code 0", () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: "amulet", enchantment: 2, cursed: false }),
        claim(0, { itemType: "amulet", amount: 200 }),
      ],
    };

    const { status, stdout, stderr } = runCli(JSON.stringify(scenario));

    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });
  it("CLI rejects invalid input with a non-zero exit code, a one-line description on stderr and an empty stdout", () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [quote({ type: "broomstick" })],
    };

    expect(runCli(JSON.stringify(scenario))).toEqual({
      status: 1,
      stdout: "",
      stderr: "claim-office: Unknown item type: broomstick\n",
    });
  });

  describe("validation", () => {
    it("does not form a block from four runes -- 100 + 10 + 5 = 115", () => {
      const rune = { type: "rune" };

      expect(premiumFor(rune, rune, rune, rune)).toEqual([{ premium: 115 }]);
    });
    it("does not split six runes into blocks -- 150 + 15 + 5 = 170", () => {
      const sixRunes = Array.from({ length: 6 }, () => ({ type: "rune" }));

      expect(premiumFor(...sixRunes)).toEqual([{ premium: 170 }]);
    });
    it("does not treat two runes and a moonstone as alike -- 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(premiumFor({ type: "rune" }, { type: "rune" }, { type: "moonstone" })).toEqual([
        { premium: 88 },
      ]);
    });
    it("charges one block of runes and one block of moonstones -- 120 + 12 + 5 = 137", () => {
      const rune = { type: "rune" };
      const moonstone = { type: "moonstone" };

      expect(premiumFor(rune, moonstone, rune, moonstone, rune, moonstone)).toEqual([{ premium: 137 }]);
    });
    it("does not form a block from three swords -- 300 + 30 + 5 = 335", () => {
      const sword = { type: "sword" };

      expect(premiumFor(sword, sword, sword)).toEqual([{ premium: 335 }]);
    });
    it("adds both risk surcharges to a cursed sword with enchantment 5 -- 100 + 50 + 30 + 10 + 5 = 195", () => {
      expect(premiumFor({ type: "sword", cursed: true, enchantment: 5 })).toEqual([{ premium: 195 }]);
    });
    it("adds no risk surcharge at enchantment 4 and explicitly not cursed -- sword 115", () => {
      expect(premiumFor({ type: "sword", cursed: false, enchantment: 4 })).toEqual([{ premium: 115 }]);
    });
    it("takes a risk surcharge of the affected item only -- cursed sword + amulet: 160 + 50 + 16 + 5 = 231", () => {
      expect(premiumFor({ type: "sword", cursed: true }, { type: "amulet" })).toEqual([
        { premium: 231 },
      ]);
    });
    it("takes the risk surcharge of a block component from its individual base premium (reading) -- one cursed of three runes: 60 + 12.5 + 6 + 5 = 83.5 -> 84", () => {
      const rune = { type: "rune" };

      expect(premiumFor({ type: "rune", cursed: true }, rune, rune)).toEqual([{ premium: 84 }]);
    });
    it("grants no loyalty discount at 1 year -- sword 115", () => {
      const results = processScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [quote({ type: "sword" })],
      });

      expect(results).toEqual([{ premium: 115 }]);
    });
    it("combines all modifiers without compounding -- cursed enchantment 5 sword, second quote, 5 years: 100 + 80 - 20 - 15 + 10 + 5 = 160", () => {
      const [, secondQuote] = processScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [quote({ type: "amulet" }), quote({ type: "sword", cursed: true, enchantment: 5 })],
      });

      expect(secondQuote).toEqual({ premium: 160 });
    });
    it("charges only the fee for an empty follow-up quote of a loyal customer -- 5", () => {
      const [, secondQuote] = processScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [quote({ type: "sword" }), quote()],
      });

      expect(secondQuote).toEqual({ premium: 5 });
    });
    it("keeps the follow-up discount at 15 % for a third quote -- sword 100", () => {
      const sword = { type: "sword" };

      const [, , thirdQuote] = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [quote(sword), quote(sword), quote(sword)],
      });

      expect(thirdQuote).toEqual({ premium: 100 });
    });
    it("does not count a claim as an earlier contract -- quote, claim, quote: second quote 100", () => {
      const sword = { type: "sword" };

      const [firstQuote, , secondQuote] = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [quote(sword), claim(0, { itemType: "sword", amount: 200 }), quote(sword)],
      });

      expect(firstQuote).toEqual({ premium: 115 });
      expect(secondQuote).toEqual({ premium: 100 });
    });
    it("rejects a type name inherited from Object.prototype as unknown -- constructor", () => {
      expect(() => premiumFor({ type: "constructor" })).toThrow("Unknown item type: constructor");
    });

    it("caps a staff policy at 1600", () => {
      const result = claimResultFor([{ type: "staff" }], { itemType: "staff", amount: 5000 });

      expect(result).toEqual({ payout: 1600, remainingCap: 0 });
    });
    it("caps a potion policy at 800", () => {
      const result = claimResultFor([{ type: "potion" }], { itemType: "potion", amount: 5000 });

      expect(result).toEqual({ payout: 800, remainingCap: 0 });
    });
    it("caps a rune policy at 500", () => {
      const result = claimResultFor([{ type: "rune" }], { itemType: "rune", amount: 5000 });

      expect(result).toEqual({ payout: 500, remainingCap: 0 });
    });
    it("caps a moonstone policy at 500", () => {
      const result = claimResultFor([{ type: "moonstone" }], { itemType: "moonstone", amount: 5000 });

      expect(result).toEqual({ payout: 500, remainingCap: 0 });
    });
    it("counts every item of a type towards the cap -- two swords: cap 4000", () => {
      const sword = { type: "sword" };

      const result = claimResultFor([sword, sword], { itemType: "sword", amount: 5000 });

      expect(result).toEqual({ payout: 4000, remainingCap: 0 });
    });
    it("ignores block price and surcharges in the cap -- three runes, one cursed: cap 1500", () => {
      const rune = { type: "rune" };

      const result = claimResultFor([{ type: "rune", cursed: true }, rune, rune], {
        itemType: "rune",
        amount: 5000,
      });

      expect(result).toEqual({ payout: 1500, remainingCap: 0 });
    });
    it("reimburses fully at enchantment 7 -- damage 500: payout 400", () => {
      const result = claimResultFor([{ type: "sword", enchantment: 7 }], {
        itemType: "sword",
        amount: 500,
      });

      expect(result).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("reimburses dragon material fully -- enchantment 5, damage 500: payout 400", () => {
      const result = claimResultFor([{ type: "sword", material: "dragon", enchantment: 5 }], {
        itemType: "sword",
        amount: 500,
      });

      expect(result).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("gives the 50 % clause precedence over dragon material -- enchantment 8, damage 500: payout 150", () => {
      const result = claimResultFor([{ type: "sword", material: "dragon", enchantment: 8 }], {
        itemType: "sword",
        amount: 500,
      });

      expect(result).toEqual({ payout: 150, remainingCap: 1850 });
    });
    it("reimburses component damage fully minus the deductible -- rune damage 200: payout 100, remaining cap 400", () => {
      const result = claimResultFor([{ type: "rune" }], { itemType: "rune", amount: 200 });

      expect(result).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("matches damages to items in policy order, whichever comes first -- plain sword + enchantment 8 sword, damages 500 and 300: 400 + 50 = 450", () => {
      const result = claimResultFor(
        [{ type: "sword" }, { type: "sword", enchantment: 8 }],
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 300 },
      );

      expect(result).toEqual({ payout: 450, remainingCap: 3550 });
    });
    it("does not offset other damages with one below the deductible -- sword 50 + amulet 500: payout 400", () => {
      const result = claimResultFor(
        [{ type: "sword" }, { type: "amulet" }],
        { itemType: "sword", amount: 50 },
        { itemType: "amulet", amount: 500 },
      );

      expect(result).toEqual({ payout: 400, remainingCap: 2800 });
    });
    it("rounds only the final payout -- two enchantment 8 swords, 301 each: 50.5 + 50.5 = 101", () => {
      const enchantedSword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 301 };

      const result = claimResultFor([enchantedSword, enchantedSword], damage, damage);

      expect(result).toEqual({ payout: 101, remainingCap: 3899 });
    });
    it("reimburses 0 for a damage amount of 0", () => {
      const result = claimResultFor([{ type: "sword" }], { itemType: "sword", amount: 0 });

      expect(result).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("pays 0 once the cap is exhausted", () => {
      const [, , claimAfterExhaustion] = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          quote({ type: "sword" }),
          claim(0, { itemType: "sword", amount: 2500 }),
          claim(0, { itemType: "sword", amount: 500 }),
        ],
      });

      expect(claimAfterExhaustion).toEqual({ payout: 0, remainingCap: 0 });
    });
    it("keeps a separate cap per policy, addressed by quote step index -- claims on policies 0 and 2", () => {
      const [, firstSwordClaim, , amuletClaim, secondSwordClaim] = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          quote({ type: "sword" }),
          claim(0, { itemType: "sword", amount: 500 }),
          quote({ type: "amulet" }),
          claim(2, { itemType: "amulet", amount: 200 }),
          claim(0, { itemType: "sword", amount: 500 }),
        ],
      });

      expect(firstSwordClaim).toEqual({ payout: 400, remainingCap: 1600 });
      expect(amuletClaim).toEqual({ payout: 100, remainingCap: 1100 });
      expect(secondSwordClaim).toEqual({ payout: 400, remainingCap: 1200 });
    });

    it("throws an Error for a damage of an unknown item type", () => {
      expect(() =>
        claimResultFor([{ type: "sword" }], { itemType: "broomstick", amount: 200 }),
      ).toThrow("Damage not covered by the policy: broomstick");
    });
    it("throws an Error for more damages of a type than the policy covers", () => {
      const damage = { itemType: "sword", amount: 200 };

      expect(() => claimResultFor([{ type: "sword" }, { type: "amulet" }], damage, damage)).toThrow(
        "Damage not covered by the policy: sword",
      );
    });
    it("CLI writes no results when a later step is invalid after valid ones", () => {
      const scenario = {
        customer: { yearsWithMHPCO: 0 },
        steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: -5 })],
      };

      expect(runCli(JSON.stringify(scenario))).toEqual({
        status: 1,
        stdout: "",
        stderr: "claim-office: Negative damage amount: -5\n",
      });
    });
    it("CLI rejects malformed JSON", () => {
      const { status, stdout, stderr } = runCli('{"customer":');

      expect({ status, stdout }).toEqual({ status: 1, stdout: "" });
      expect(stderr).toMatch(/^claim-office: .+\n$/);
    });
  });
});
