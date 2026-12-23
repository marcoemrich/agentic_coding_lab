import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  processScenario,
  type Damage,
  type Item,
  type QuoteResult,
  type StepResult,
} from "./claim-office";

function quotePremium(items: Item[], yearsWithMHPCO = 0): number {
  const { results } = processScenario({
    customer: { yearsWithMHPCO },
    steps: [{ op: "quote", items }],
  });
  return (results[0] as QuoteResult).premium;
}

function claimOn(items: Item[], ...claims: Damage[][]): StepResult[] {
  const { results } = processScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({
        op: "claim" as const,
        policy: 0,
        incident: { cause: "dragon attack", damages },
      })),
    ],
  });
  return results.slice(1);
}

function alike(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function runCli(scenario: unknown) {
  return spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
}

function expectCliToRejectClaimOnSword(damages: Damage[], message: RegExp): void {
  const { status, stdout, stderr } = runCli({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages } },
    ],
  });

  expect(status).toBeGreaterThan(0);
  expect(stdout).toBe("");
  expect(stderr).toMatch(message);
}

describe("MHPCO claim office", () => {
  // Quotes (every quoted premium includes 10 % first insurance and the 5 G fee)
  it("quotes an empty item list -- premium 5 G (only the processing fee)", () => {
    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [] }],
    });

    expect(results).toEqual([{ premium: 5 }]);
  });

  it("quotes a plain sword for a newcomer -- 100 + 10 first insurance + 5 fee = 115 G", () => {
    expect(quotePremium([{ type: "sword" }])).toBe(115);
  });

  it("quotes a plain amulet -- 60 + 6 + 5 = 71 G", () => {
    expect(quotePremium([{ type: "amulet" }])).toBe(71);
  });

  it("quotes a plain staff -- 80 + 8 + 5 = 93 G", () => {
    expect(quotePremium([{ type: "staff" }])).toBe(93);
  });

  it("quotes a plain potion -- 40 + 4 + 5 = 49 G", () => {
    expect(quotePremium([{ type: "potion" }])).toBe(49);
  });

  it("quotes 2 runes -- base 50, premium 50 + 5 + 5 = 60 G", () => {
    expect(quotePremium(alike("rune", 2))).toBe(60);
  });

  it("quotes 2 moonstones -- base 50, premium 60 G", () => {
    expect(quotePremium(alike("moonstone", 2))).toBe(60);
  });

  it("rounds a premium of 197.5 G up -- 7 runes, base 175, premium 198 G", () => {
    expect(quotePremium(alike("rune", 7))).toBe(198);
  });

  it("quotes 3 runes as a building block -- base 60, premium 71 G", () => {
    expect(quotePremium(alike("rune", 3))).toBe(71);
  });

  it("quotes 3 runes + 3 moonstones as two separate blocks -- base 120, premium 137 G", () => {
    expect(quotePremium([...alike("rune", 3), ...alike("moonstone", 3)])).toBe(137);
  });

  it("adds the 50 % curse surcharge -- newcomer's cursed sword (steel, enchantment 3), premium 165 G", () => {
    expect(
      quotePremium([{ type: "sword", material: "steel", enchantment: 3, cursed: true }]),
    ).toBe(165);
  });

  it("adds the 30 % high-enchantment surcharge at exactly enchantment 5 -- sword, premium 145 G", () => {
    expect(quotePremium([{ type: "sword", enchantment: 5 }])).toBe(145);
  });

  it("grants the 20 % loyalty discount at exactly 2 years -- sword, premium 95 G", () => {
    expect(quotePremium([{ type: "sword" }], 2)).toBe(95);
  });

  it("grants the 15 % follow-up discount on the second quote -- swords, premiums 115 G then 100 G", () => {
    const swordQuote = { op: "quote" as const, items: [{ type: "sword" }] };

    const { results } = processScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [swordQuote, swordQuote],
    });

    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  it("throws an Error for a quote with an unknown item type -- broomstick", () => {
    expect(() => quotePremium([{ type: "broomstick" }])).toThrow(Error);
  });

  // Claims
  it("reimburses standard damage minus the deductible -- steel sword, enchantment 3, damage 500, payout 400, remaining cap 1600", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };

    expect(claimOn([sword], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it("caps at twice the sum of all insurance values -- one of each item type, sum 3300, cap 6600", () => {
    const oneOfEach = ["sword", "amulet", "staff", "potion", "rune", "moonstone"].map((type) => ({
      type,
    }));

    expect(claimOn(oneOfEach, [{ itemType: "sword", amount: 200 }])).toEqual([
      { payout: 100, remainingCap: 6500 },
    ]);
  });

  it("applies the deductible once per damaged item -- sword 500 + amulet 300, payout 600", () => {
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ];

    expect(claimOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([
      { payout: 600, remainingCap: 2600 },
    ]);
  });

  it("reimburses 50 % at exactly enchantment 8, even for dragon material -- damage 1000, payout 400", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 8 };

    expect(claimOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });

  it("rounds a payout of 350.5 G down -- sword enchantment 9, damage 901, payout 350", () => {
    const sword = { type: "sword", enchantment: 9 };

    expect(claimOn([sword], [{ itemType: "sword", amount: 901 }])).toEqual([
      { payout: 350, remainingCap: 1650 },
    ]);
  });

  it("reduces the payout to the remaining cap -- sword, two claims of 1500: 1400/600 then 600/0", () => {
    const damages = [{ itemType: "sword", amount: 1500 }];

    expect(claimOn([{ type: "sword" }], damages, damages)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it("pays nothing for damage below the deductible (reading: a payout is never negative) -- sword 50 + amulet 300, payout 200", () => {
    const damages = [
      { itemType: "sword", amount: 50 },
      { itemType: "amulet", amount: 300 },
    ];

    expect(claimOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([
      { payout: 200, remainingCap: 3000 },
    ]);
  });

  it("throws an Error for damage to an item that is not part of the policy -- amulet damaged, only a sword insured", () => {
    expect(() => claimOn([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }])).toThrow(Error);
  });

  it("throws an Error for more damages of a type than items covered -- two sword damages, one sword insured", () => {
    const damage = { itemType: "sword", amount: 300 };

    expect(() => claimOn([{ type: "sword" }], [damage, damage])).toThrow(Error);
  });

  it("throws an Error for a negative damage amount -- -200", () => {
    expect(() => claimOn([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(Error);
  });

  it("throws an Error when a claim's policy index is not an earlier quote step (reading) -- policy 1 is the claim itself", () => {
    const selfReferringClaim = {
      op: "claim" as const,
      policy: 1,
      incident: { cause: "fire", damages: [{ itemType: "sword", amount: 200 }] },
    };

    expect(() =>
      processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "quote", items: [{ type: "sword" }] }, selfReferringClaim],
      }),
    ).toThrow(/policy/i);
  });

  // CLI
  it("CLI writes the results as JSON to stdout -- schema example: premium 59, payout 100, remaining cap 1100", () => {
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

    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it("CLI exits non-zero with an error on stderr and nothing on stdout -- unknown item type", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });

    expect(status).toBeGreaterThan(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/broomstick/);
    expect(stderr, "a description, not a stack trace").not.toMatch(/^\s+at /m);
  });

  describe("validation", () => {
    it("quotes 4 runes without a block -- base 100, premium 115 G", () => {
      expect(quotePremium(alike("rune", 4))).toBe(115);
    });

    it("quotes 2 runes + 1 moonstone without a block -- base 75, 87.5 rounded up to 88 G", () => {
      expect(quotePremium([...alike("rune", 2), { type: "moonstone" }])).toBe(88);
    });

    it("applies the curse surcharge to the cursed item only -- cursed sword + plain amulet, 210 + 16 + 5 = 231 G", () => {
      expect(quotePremium([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });

    it("adds both surcharges to a cursed sword with enchantment 5 -- premium 195 G", () => {
      expect(quotePremium([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });

    it("adds no high-enchantment surcharge at enchantment 4 -- plain 115 G, cursed 165 G", () => {
      expect(quotePremium([{ type: "sword", enchantment: 4 }])).toBe(115);
      expect(quotePremium([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });

    it("grants no loyalty discount at 1 year -- sword, premium 115 G", () => {
      expect(quotePremium([{ type: "sword" }], 1)).toBe(115);
    });

    it("quotes a long-standing customer's second contract -- cursed sword, enchantment 7, 3 years, premium 160 G", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };

      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "amulet" }] },
          { op: "quote", items: [cursedSword] },
        ],
      });

      expect(results[1]).toEqual({ premium: 160 });
    });

    it("pays a rune damage of 200 -- payout 100, remaining cap 400", () => {
      expect(claimOn([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 400 },
      ]);
    });

    it("caps an amulet policy at 1200", () => {
      expect(claimOn([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 1100 },
      ]);
    });

    it("caps a staff policy at 1600", () => {
      expect(claimOn([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 1500 },
      ]);
    });

    it("caps a potion policy at 800", () => {
      expect(claimOn([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 700 },
      ]);
    });

    it("caps a moonstone policy at 500", () => {
      expect(claimOn([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 400 },
      ]);
    });

    it("caps a sword + amulet policy at 3200", () => {
      expect(claimOn([{ type: "sword" }, { type: "amulet" }], [{ itemType: "sword", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 3100 },
      ]);
    });

    it("caps a cursed sword at 2000 -- premium modifiers do not raise the cap", () => {
      expect(claimOn([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 1900 },
      ]);
    });

    it("caps a sword + 3 runes policy at 3500 -- the block discount does not lower the cap", () => {
      expect(claimOn([{ type: "sword" }, ...alike("rune", 3)], [{ itemType: "sword", amount: 200 }])).toEqual([
        { payout: 100, remainingCap: 3400 },
      ]);
    });

    it("treats two sword damages as separate damages -- two swords, cap 4000, damages 500 + 500, payout 800, remaining 3200", () => {
      const damage = { itemType: "sword", amount: 500 };

      expect(claimOn(alike("sword", 2), [damage, damage])).toEqual([
        { payout: 800, remainingCap: 3200 },
      ]);
    });

    it("matches damages to items of the same type in policy order (reading) -- swords enchantment 9 and 3, damages 1000 and 500, payout 400 + 400 = 800", () => {
      const swords = [
        { type: "sword", enchantment: 9 },
        { type: "sword", enchantment: 3 },
      ];
      const damages = [
        { itemType: "sword", amount: 1000 },
        { itemType: "sword", amount: 500 },
      ];

      expect(claimOn(swords, damages)).toEqual([{ payout: 800, remainingCap: 3200 }]);
    });

    it("dragon sword, enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };

      expect(claimOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });

    it("dragon sword, enchantment 5, damage 800 -- payout 700", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };

      expect(claimOn([sword], [{ itemType: "sword", amount: 800 }])).toEqual([
        { payout: 700, remainingCap: 1300 },
      ]);
    });

    it("steel sword, enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9 };

      expect(claimOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });

    it("steel sword, enchantment 7, damage 1000 -- payout 900, no 50 % clause below enchantment 8", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };

      expect(claimOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([
        { payout: 900, remainingCap: 1100 },
      ]);
    });

    it("throws an Error for a damage with an unknown item type -- broomstick", () => {
      expect(() => claimOn([{ type: "sword" }], [{ itemType: "broomstick", amount: 300 }])).toThrow(
        /broomstick/,
      );
    });

    it("resolves the policy by step index and keeps caps per policy -- quote, claim, quote, claim on policy 2", () => {
      const claimAgainst = (policy: number, itemType: string, amount: number) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "fire", damages: [{ itemType, amount }] },
      });

      const { results } = processScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          claimAgainst(0, "sword", 1500),
          { op: "quote", items: [{ type: "amulet" }] },
          claimAgainst(2, "amulet", 200),
        ],
      });

      expect(results).toEqual([
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { premium: 62 },
        { payout: 100, remainingCap: 1100 },
      ]);
    });

    it("CLI rejects a claim for an uninsured item -- non-zero exit, stderr message, empty stdout", () => {
      expectCliToRejectClaimOnSword([{ itemType: "amulet", amount: 300 }], /amulet/);
    });

    it("CLI rejects more damages than covered items -- non-zero exit, stderr message, empty stdout", () => {
      const damage = { itemType: "sword", amount: 300 };

      expectCliToRejectClaimOnSword([damage, damage], /sword/);
    });

    it("CLI rejects a negative damage amount -- non-zero exit, stderr message, empty stdout", () => {
      expectCliToRejectClaimOnSword([{ itemType: "sword", amount: -200 }], /-200/);
    });
  });
});
