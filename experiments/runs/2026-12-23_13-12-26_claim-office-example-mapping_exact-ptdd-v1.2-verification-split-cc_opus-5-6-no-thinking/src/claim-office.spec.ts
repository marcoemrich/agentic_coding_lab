import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { Damage } from "./claim.js";
import { type ClaimStep, processScenario } from "./claim-office.js";
import type { Item } from "./item.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

function quotePremium(items: Item[], customer = NEWCOMER) {
  return processScenario({ customer, steps: [{ op: "quote", items }] }).results;
}

function claimOn(policy: number, damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

function claimResults(items: Item[], ...claims: Damage[][]) {
  const steps = [{ op: "quote" as const, items }, ...claims.map((damages) => claimOn(0, damages))];
  return processScenario({ customer: NEWCOMER, steps }).results.slice(1);
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function runCliClaimOnSword(damages: Damage[]) {
  const steps = [{ op: "quote", items: [{ type: "sword" }] }, claimOn(0, damages)];
  return runCli({ customer: NEWCOMER, steps });
}

describe("Claim Office", () => {
  it("quotes an empty item list -- premium 5 (processing fee only)", () => {
    expect(quotePremium([])).toEqual([{ premium: 5 }]);
  });

  it("quotes a plain sword for a newcomer -- premium 115 (100 base + 10 first insurance + 5 fee)", () => {
    expect(quotePremium([{ type: "sword" }])).toEqual([{ premium: 115 }]);
  });

  it("quotes a plain amulet -- premium 71 (60 + 6 + 5)", () => {
    expect(quotePremium([{ type: "amulet" }])).toEqual([{ premium: 71 }]);
  });

  it("quotes a plain staff -- premium 93 (80 + 8 + 5)", () => {
    expect(quotePremium([{ type: "staff" }])).toEqual([{ premium: 93 }]);
  });

  it("quotes a plain potion -- premium 49 (40 + 4 + 5)", () => {
    expect(quotePremium([{ type: "potion" }])).toEqual([{ premium: 49 }]);
  });

  it("sums the base premiums of a sword and an amulet -- premium 181 (160 + 16 + 5)", () => {
    expect(quotePremium([{ type: "sword" }, { type: "amulet" }])).toEqual([{ premium: 181 }]);
  });

  it("throws an Error naming the type when a quote contains an unknown item type (broomstick)", () => {
    expect(() => quotePremium([{ type: "broomstick" }])).toThrow("unknown item type: broomstick");
  });

  it("quotes 2 runes at 25 each -- premium 60 (50 + 5 + 5)", () => {
    expect(quotePremium([{ type: "rune" }, { type: "rune" }])).toEqual([{ premium: 60 }]);
  });

  it("rounds a premium of 197.5 up -- 7 runes, premium 198 (175 + 17.5 + 5)", () => {
    expect(quotePremium(Array(7).fill({ type: "rune" }))).toEqual([{ premium: 198 }]);
  });

  it("quotes 3 runes as a building block -- premium 71 (60 + 6 + 5)", () => {
    expect(quotePremium(Array(3).fill({ type: "rune" }))).toEqual([{ premium: 71 }]);
  });

  it("quotes 2 runes + 1 moonstone without a block -- premium 88 (75 + 7.5 + 5 rounded up)", () => {
    const items = [{ type: "rune" }, { type: "rune" }, { type: "moonstone" }];
    expect(quotePremium(items)).toEqual([{ premium: 88 }]);
  });

  it("quotes 3 runes + 3 moonstones as two blocks -- premium 137 (120 + 12 + 5)", () => {
    const items = [...Array(3).fill({ type: "rune" }), ...Array(3).fill({ type: "moonstone" })];
    expect(quotePremium(items)).toEqual([{ premium: 137 }]);
  });

  it("adds 50 % for a cursed sword: newcomer integration example -- premium 165", () => {
    const items = [{ type: "sword", material: "steel", enchantment: 3, cursed: true }];
    expect(quotePremium(items)).toEqual([{ premium: 165 }]);
  });

  it("adds 30 % at exactly enchantment 5 -- premium 145 (100 + 30 + 10 + 5)", () => {
    expect(quotePremium([{ type: "sword", enchantment: 5 }])).toEqual([{ premium: 145 }]);
  });

  it("grants the loyalty discount at exactly 2 years -- premium 95 (100 + 10 - 20 + 5)", () => {
    expect(quotePremium([{ type: "sword" }], { yearsWithMHPCO: 2 })).toEqual([{ premium: 95 }]);
  });

  it("grants 15 % on the second quote of a scenario -- premium 100 (100 + 10 - 15 + 5)", () => {
    const quote = { op: "quote" as const, items: [{ type: "sword" }] };
    const { results } = processScenario({ customer: NEWCOMER, steps: [quote, quote] });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  it("reimburses a regular sword, damage 500 -- payout 400, remaining cap 1600", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimResults([sword], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it("reimburses an amulet, damage 200 -- payout 100, remaining cap 1100 (2 x 600 - 100)", () => {
    expect(claimResults([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 1100 },
    ]);
  });

  it("reimburses a staff, damage 200 -- payout 100, remaining cap 1500 (2 x 800 - 100)", () => {
    expect(claimResults([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 1500 },
    ]);
  });

  it("reimburses a potion, damage 200 -- payout 100, remaining cap 700 (2 x 400 - 100)", () => {
    expect(claimResults([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 700 },
    ]);
  });

  it("reimburses a rune, damage 200 -- payout 100, remaining cap 400 (2 x 250 - 100)", () => {
    expect(claimResults([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 400 },
    ]);
  });

  it("reimburses a moonstone, damage 200 -- payout 100, remaining cap 400 (2 x 250 - 100)", () => {
    expect(claimResults([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 400 },
    ]);
  });

  it("applies the deductible per damaged item: sword 500 and amulet 300 -- payout 600, remaining cap 2600", () => {
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ];
    expect(claimResults([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([
      { payout: 600, remainingCap: 2600 },
    ]);
  });

  it("pays 0, never a negative amount, for damage below the deductible (reading) -- sword damage 50, payout 0", () => {
    expect(claimResults([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual([
      { payout: 0, remainingCap: 2000 },
    ]);
  });

  it("reimburses 50 % for a steel sword of enchantment 9, damage 1000 -- payout 400", () => {
    const sword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claimResults([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it("rounds a payout of 350.5 down -- sword of enchantment 9, damage 901, payout 350", () => {
    const sword = { type: "sword", enchantment: 9 };
    expect(claimResults([sword], [{ itemType: "sword", amount: 901 }])).toEqual([
      { payout: 350, remainingCap: 1650 },
    ]);
  });

  it("matches the nth damage of a type to the nth insured item of that type (reading) -- swords of enchantment 3 and 9, damage 1000 each, payout 1300", () => {
    const swords = [
      { type: "sword", enchantment: 3 },
      { type: "sword", enchantment: 9 },
    ];
    const damage = { itemType: "sword", amount: 1000 };
    expect(claimResults(swords, [damage, damage])).toEqual([{ payout: 1300, remainingCap: 2700 }]);
  });

  it("reduces the payout to the remaining cap over two claims of 1500 -- 1400/600 then 600/0", () => {
    const damages = [{ itemType: "sword", amount: 1500 }];
    expect(claimResults([{ type: "sword" }], damages, damages)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it("resolves the policy by step index -- quote, claim, quote, claim on policy 2", () => {
    const steps = [
      { op: "quote" as const, items: [{ type: "sword" }] },
      claimOn(0, [{ itemType: "sword", amount: 500 }]),
      { op: "quote" as const, items: [{ type: "amulet" }] },
      claimOn(2, [{ itemType: "amulet", amount: 200 }]),
    ];
    const { results } = processScenario({ customer: NEWCOMER, steps });
    expect(results[3]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("throws an Error when there are more damages of a type than insured items (two swords damaged, one insured)", () => {
    const damage = { itemType: "sword", amount: 500 };
    expect(() => claimResults([{ type: "sword" }], [damage, damage])).toThrow(
      "damaged item is not insured: sword",
    );
  });

  it("throws an Error when a damage amount is negative (-200)", () => {
    expect(() => claimResults([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(
      "damage amount must not be negative: -200",
    );
  });

  it("throws an Error when a claim refers to a step that is not a policy (reading)", () => {
    const damages = [{ itemType: "sword", amount: 500 }];
    const quote = { op: "quote" as const, items: [{ type: "sword" }] };
    const steps = [quote, claimOn(0, damages), claimOn(1, damages)];
    expect(() => processScenario({ customer: NEWCOMER, steps })).toThrow("no policy at step 1");
  });

  it("CLI answers the schema example from stdin -- premium 59, payout 100, remaining cap 1100", () => {
    const scenario = {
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
    };
    expect(runCli(scenario)).toEqual({
      status: 0,
      stdout: '{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}\n',
      stderr: "",
    });
  });

  it("CLI exits non-zero with a one-line error on stderr and empty stdout for an unknown quote item type", () => {
    const steps = [{ op: "quote", items: [{ type: "broomstick" }] }];
    expect(runCli({ customer: NEWCOMER, steps })).toEqual({
      status: 1,
      stdout: "",
      stderr: "claim-office: unknown item type: broomstick\n",
    });
  });


  describe("validation", () => {
    it("quotes 4 runes without a block -- premium 115 (100 + 10 + 5)", () => {
      expect(quotePremium(Array(4).fill({ type: "rune" }))).toEqual([{ premium: 115 }]);
    });

    it("forms no block from 3 swords, blocks are for components only -- premium 335 (300 + 30 + 5)", () => {
      expect(quotePremium(Array(3).fill({ type: "sword" }))).toEqual([{ premium: 335 }]);
    });

    it("surcharges only the cursed sword, not the plain amulet -- premium 231 (210 + 16 + 5)", () => {
      expect(quotePremium([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual([
        { premium: 231 },
      ]);
    });

    it("surcharges a cursed rune inside a block on its 20 G share (reading) -- premium 81 (60 + 10 + 6 + 5)", () => {
      const items = [{ type: "rune", cursed: true }, { type: "rune" }, { type: "rune" }];
      expect(quotePremium(items)).toEqual([{ premium: 81 }]);
    });

    it("adds no high-enchantment surcharge at enchantment 4 -- premium 115", () => {
      expect(quotePremium([{ type: "sword", enchantment: 4 }])).toEqual([{ premium: 115 }]);
    });

    it("adds only the curse surcharge to a cursed sword of enchantment 4 -- premium 165", () => {
      expect(quotePremium([{ type: "sword", enchantment: 4, cursed: true }])).toEqual([{ premium: 165 }]);
    });

    it("adds both surcharges to a cursed sword of enchantment 5 -- premium 195", () => {
      expect(quotePremium([{ type: "sword", enchantment: 5, cursed: true }])).toEqual([{ premium: 195 }]);
    });

    it("grants no loyalty discount at 1 year -- premium 115", () => {
      expect(quotePremium([{ type: "sword" }], { yearsWithMHPCO: 1 })).toEqual([{ premium: 115 }]);
    });

    it("quotes the long-standing customer's second contract: cursed sword of enchantment 7 -- premium 160", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const steps = [
        { op: "quote" as const, items: [] },
        { op: "quote" as const, items: [sword] },
      ];
      const { results } = processScenario({ customer: { yearsWithMHPCO: 3 }, steps });
      expect(results[1]).toEqual({ premium: 160 });
    });

    it("grants 15 % on the third quote as well -- premium 100", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const { results } = processScenario({ customer: NEWCOMER, steps: [quote, quote, quote] });
      expect(results[2]).toEqual({ premium: 100 });
    });

    it("does not count a claim as a contract -- quote, claim, quote gives 115 then 100", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const steps = [quote, claimOn(0, [{ itemType: "sword", amount: 500 }]), quote];
      const { results } = processScenario({ customer: NEWCOMER, steps });
      expect(results).toEqual([
        { premium: 115 },
        { payout: 400, remainingCap: 1600 },
        { premium: 100 },
      ]);
    });

    it("reimburses 50 % for a dragon-material sword of exactly enchantment 8, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimResults([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });

    it("lets the 50 % rule win for a dragon-material sword of enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimResults([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });

    it("fully reimburses a dragon-material sword of enchantment 5, damage 800 -- payout 700", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimResults([sword], [{ itemType: "sword", amount: 800 }])).toEqual([
        { payout: 700, remainingCap: 1300 },
      ]);
    });

    it("fully reimburses a steel sword of enchantment 7, damage 800 -- payout 700", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimResults([sword], [{ itemType: "sword", amount: 800 }])).toEqual([
        { payout: 700, remainingCap: 1300 },
      ]);
    });

    it("insures two swords for 2000, both damaged by 500 -- payout 800, remaining cap 3200", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResults([{ type: "sword" }, { type: "sword" }], [damage, damage])).toEqual([
        { payout: 800, remainingCap: 3200 },
      ]);
    });

    it("caps a sword and amulet policy at 3200 -- damage 5000 to the sword, payout 3200, remaining 0", () => {
      const items = [{ type: "sword" }, { type: "amulet" }];
      expect(claimResults(items, [{ itemType: "sword", amount: 5000 }])).toEqual([
        { payout: 3200, remainingCap: 0 },
      ]);
    });

    it("caps a cursed sword at 2000, unaffected by premium modifiers -- damage 5000, payout 2000", () => {
      const items = [{ type: "sword", cursed: true }];
      expect(claimResults(items, [{ itemType: "sword", amount: 5000 }])).toEqual([
        { payout: 2000, remainingCap: 0 },
      ]);
    });

    it("caps a sword and 3 runes at 3500, unaffected by the block discount -- damage 5000, payout 3500", () => {
      const items = [{ type: "sword" }, ...Array(3).fill({ type: "rune" })];
      expect(claimResults(items, [{ itemType: "sword", amount: 5000 }])).toEqual([
        { payout: 3500, remainingCap: 0 },
      ]);
    });

    it("keeps the caps of two policies independent", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const damages = [{ itemType: "sword", amount: 1500 }];
      const steps = [quote, quote, claimOn(0, damages), claimOn(1, damages)];
      const { results } = processScenario({ customer: NEWCOMER, steps });
      expect(results.slice(2)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });

    it("throws an Error when an amulet is damaged but only a sword is insured", () => {
      expect(() => claimResults([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }])).toThrow(
        "damaged item is not insured: amulet",
      );
    });

    it("throws an Error when the damaged item has an unknown type", () => {
      expect(() =>
        claimResults([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }]),
      ).toThrow("damaged item is not insured: broomstick");
    });

    it("CLI exits non-zero with stderr for more sword damages than insured swords", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(runCliClaimOnSword([damage, damage])).toEqual({
        status: 1,
        stdout: "",
        stderr: "claim-office: damaged item is not insured: sword\n",
      });
    });

    it("CLI exits non-zero with stderr for a damaged item outside the policy", () => {
      expect(runCliClaimOnSword([{ itemType: "amulet", amount: 200 }])).toEqual({
        status: 1,
        stdout: "",
        stderr: "claim-office: damaged item is not insured: amulet\n",
      });
    });

    it("CLI exits non-zero with stderr for a negative damage amount", () => {
      expect(runCliClaimOnSword([{ itemType: "sword", amount: -200 }])).toEqual({
        status: 1,
        stdout: "",
        stderr: "claim-office: damage amount must not be negative: -200\n",
      });
    });

  });
});
