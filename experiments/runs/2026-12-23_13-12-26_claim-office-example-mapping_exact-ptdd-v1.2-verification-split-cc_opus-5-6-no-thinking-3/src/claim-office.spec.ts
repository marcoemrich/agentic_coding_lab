import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario, type Scenario } from "./claim-office.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

type Step = Scenario["steps"][number];
type QuoteStep = Extract<Step, { op: "quote" }>;
type Item = QuoteStep["items"][number];
type Damage = Extract<Step, { op: "claim" }>["incident"]["damages"][number];

function quote(...items: Item[]): QuoteStep {
  return { op: "quote", items };
}

function claim(policy: number, ...damages: Damage[]): Step {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

function resultsOf(steps: Step[], customer = NEWCOMER) {
  return runScenario({ customer, steps }).results;
}

function premiumOf(items: Item[], customer = NEWCOMER) {
  return resultsOf([quote(...items)], customer)[0];
}

function claimResultOf(items: Item[], ...damages: Damage[]) {
  return resultsOf([quote(...items), claim(0, ...damages)])[1];
}

function times(count: number, item: Item): Item[] {
  return Array.from({ length: count }, () => item);
}

function runCli(scenario: Scenario) {
  const input = JSON.stringify(scenario);
  const args = ["--import", "tsx", "src/cli.ts"];
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { input, encoding: "utf8" });
  return { status, stdout, stderr };
}

describe("Claim Office", () => {
  it("quotes an empty item list -- premium 5 G (only the processing fee)", () => {
    expect(resultsOf([quote()])).toEqual([{ premium: 5 }]);
  });
  it("quotes a plain sword -- 100 base + 10 first insurance + 5 fee = 115 G", () => {
    expect(premiumOf([{ type: "sword" }])).toEqual({ premium: 115 });
  });
  it("quotes a plain amulet -- 60 + 6 + 5 = 71 G", () => {
    expect(premiumOf([{ type: "amulet" }])).toEqual({ premium: 71 });
  });
  it("quotes a plain staff -- 80 + 8 + 5 = 93 G", () => {
    expect(premiumOf([{ type: "staff" }])).toEqual({ premium: 93 });
  });
  it("quotes a plain potion -- 40 + 4 + 5 = 49 G", () => {
    expect(premiumOf([{ type: "potion" }])).toEqual({ premium: 49 });
  });
  it("quotes 2 runes -- base 50 G, premium 60 G", () => {
    expect(premiumOf(times(2, { type: "rune" }))).toEqual({ premium: 60 });
  });
  it("quotes 2 moonstones -- base 50 G, premium 60 G", () => {
    expect(premiumOf(times(2, { type: "moonstone" }))).toEqual({ premium: 60 });
  });
  it("rounds a premium up -- 7 runes, base 175 G, 197.5 G becomes 198 G", () => {
    expect(premiumOf(times(7, { type: "rune" }))).toEqual({ premium: 198 });
  });
  it("quotes a block of 3 runes -- base 60 G, premium 71 G", () => {
    expect(premiumOf(times(3, { type: "rune" }))).toEqual({ premium: 71 });
  });
  it("quotes 3 runes + 3 moonstones as two blocks -- base 120 G, premium 137 G", () => {
    const items = [...times(3, { type: "rune" }), ...times(3, { type: "moonstone" })];
    expect(premiumOf(items)).toEqual({ premium: 137 });
  });
  it("adds 50 % for a cursed sword (newcomer example) -- premium 165 G", () => {
    const item = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    expect(premiumOf([item])).toEqual({ premium: 165 });
  });
  it("adds 30 % for a sword with exactly enchantment 5 -- premium 145 G", () => {
    expect(premiumOf([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
  });
  it("deducts 20 % loyalty at exactly 2 years -- sword premium 95 G", () => {
    expect(premiumOf([{ type: "sword" }], { yearsWithMHPCO: 2 })).toEqual({ premium: 95 });
  });
  it("deducts 15 % on a follow-up contract -- second sword premium 100 G", () => {
    const sword = { type: "sword" };
    expect(resultsOf([quote(sword), quote(sword)])).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("rejects a quote with an unknown item type by throwing an Error (chosen reading of rejection)", () => {
    expect(() => premiumOf([{ type: "broomstick" }])).toThrow(Error);
  });
  it("pays a regular sword damage of 500 G minus deductible -- payout 400 G, remaining cap 1600 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimResultOf([sword], { itemType: "sword", amount: 500 })).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });
  it("caps a sword + amulet policy at 3200 G -- amulet damage 300 G pays 200 G, remaining cap 3000 G", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    expect(claimResultOf(items, { itemType: "amulet", amount: 300 })).toEqual({
      payout: 200,
      remainingCap: 3000,
    });
  });
  it("caps a staff policy at twice 800 G -- damage 200 G pays 100 G, remaining cap 1500 G", () => {
    expect(claimResultOf([{ type: "staff" }], { itemType: "staff", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 1500,
    });
  });
  it("caps a potion policy at twice 400 G -- damage 200 G pays 100 G, remaining cap 700 G", () => {
    expect(claimResultOf([{ type: "potion" }], { itemType: "potion", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 700,
    });
  });
  it("pays a rune damage of 200 G -- payout 100 G, remaining cap 400 G (twice 250 G)", () => {
    expect(claimResultOf([{ type: "rune" }], { itemType: "rune", amount: 200 })).toEqual({
      payout: 100,
      remainingCap: 400,
    });
  });
  it("reimburses 50 % at exactly enchantment 8 -- dragon-material sword, damage 1000 G pays 400 G", () => {
    const sword = { type: "sword", material: "dragon", enchantment: 8 };
    expect(claimResultOf([sword], { itemType: "sword", amount: 1000 })).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });
  it("applies the deductible per damaged item -- sword 500 G + amulet 300 G pays 600 G", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ];
    expect(claimResultOf(items, ...damages)).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("matches same-type damages to insured items in policy order (chosen reading) -- swords of enchantment 3 and 9, damages 500 G and 1000 G pay 800 G", () => {
    const items = [
      { type: "sword", enchantment: 3 },
      { type: "sword", enchantment: 9 },
    ];
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "sword", amount: 1000 },
    ];
    expect(claimResultOf(items, ...damages)).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("pays nothing for a damage below the deductible (chosen reading) -- damage 60 G pays 0 G, cap unchanged", () => {
    expect(claimResultOf([{ type: "sword" }], { itemType: "sword", amount: 60 })).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });
  it("rounds a payout down -- 350.5 G becomes 350 G", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(claimResultOf([sword], { itemType: "sword", amount: 901 })).toEqual({
      payout: 350,
      remainingCap: 1650,
    });
  });
  it("reduces a second claim to the remaining cap -- 1500 G twice pays 1400 G (600 G left), then 600 G (0 G left)", () => {
    const damage = { itemType: "sword", amount: 1500 };
    const results = resultsOf([quote({ type: "sword" }), claim(0, damage), claim(0, damage)]);
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("rejects a claim for an item that is not part of the policy by throwing an Error", () => {
    const damage = { itemType: "amulet", amount: 300 };
    expect(() => claimResultOf([{ type: "sword" }], damage)).toThrow(Error);
  });
  it("rejects a damage amount of -200 by throwing an Error", () => {
    const damage = { itemType: "sword", amount: -200 };
    expect(() => claimResultOf([{ type: "sword" }], damage)).toThrow(Error);
  });
  it("rejects a claim whose policy index is not an earlier quote step by throwing an Error (chosen reading)", () => {
    expect(() => resultsOf([quote({ type: "sword" }), claim(1)])).toThrow(Error);
  });
  it("CLI reads a scenario from stdin and writes results to stdout -- schema example: premium 59 G, payout 100 G, remaining cap 1100 G", () => {
    const amulet = { type: "amulet", material: "silver", enchantment: 2, cursed: false };
    const steps = [quote(amulet), claim(0, { itemType: "amulet", amount: 200 })];
    const { status, stdout } = runCli({ customer: { yearsWithMHPCO: 5 }, steps });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });
  it("CLI rejects an unknown item type -- non-zero exit status, error on stderr, nothing on stdout", () => {
    const steps = [quote({ type: "sword" }), quote({ type: "broomstick" })];
    const { status, stdout, stderr } = runCli({ customer: NEWCOMER, steps });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("Unknown item type: broomstick\n");
  });

  describe("validation", () => {
    it("quotes 4 runes without a block -- base 100 G, premium 115 G", () => {
      expect(premiumOf(times(4, { type: "rune" }))).toEqual({ premium: 115 });
    });
    it("quotes 2 runes + 1 moonstone without a block -- base 75 G, 87.5 G becomes 88 G", () => {
      const items = [...times(2, { type: "rune" }), { type: "moonstone" }];
      expect(premiumOf(items)).toEqual({ premium: 88 });
    });
    it("applies the cursed surcharge only to the cursed item -- cursed sword + plain amulet, 210 G + 16 G + 5 G = 231 G", () => {
      const items = [{ type: "sword", cursed: true }, { type: "amulet" }];
      expect(premiumOf(items)).toEqual({ premium: 231 });
    });
    it("applies both surcharges to a cursed sword of enchantment 5 -- premium 195 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
    });
    it("adds no high-enchantment surcharge at enchantment 4 -- premium 115 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });
    it("applies only the curse surcharge to a cursed sword of enchantment 4 -- premium 165 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
    });
    it("grants no loyalty discount at 1 year -- sword premium 115 G", () => {
      expect(premiumOf([{ type: "sword" }], { yearsWithMHPCO: 1 })).toEqual({ premium: 115 });
    });
    it("quotes a long-standing customer's second contract -- cursed sword of enchantment 7, premium 160 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const results = resultsOf([quote({ type: "amulet" }), quote(sword)], { yearsWithMHPCO: 3 });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("keeps the follow-up discount on a third contract -- sword premium 100 G", () => {
      const sword = { type: "sword" };
      expect(resultsOf([quote(sword), quote(sword), quote(sword)])[2]).toEqual({ premium: 100 });
    });
    it("caps a moonstone policy at twice 250 G -- damage 200 G pays 100 G, remaining cap 400 G", () => {
      const damage = { itemType: "moonstone", amount: 200 };
      expect(claimResultOf([{ type: "moonstone" }], damage)).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("lets the 50 % rule win over dragon material -- enchantment 9, damage 1000 G pays 400 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      const damage = { itemType: "sword", amount: 1000 };
      expect(claimResultOf([sword], damage)).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("fully reimburses dragon material at enchantment 5 -- damage 800 G pays 700 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      const damage = { itemType: "sword", amount: 800 };
      expect(claimResultOf([sword], damage)).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("halves a steel sword damage at enchantment 9 -- damage 1000 G pays 400 G", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9 };
      const damage = { itemType: "sword", amount: 1000 };
      expect(claimResultOf([sword], damage)).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("fully reimburses at enchantment 7 -- damage 1000 G pays 900 G", () => {
      const damage = { itemType: "sword", amount: 1000 };
      expect(claimResultOf([{ type: "sword", enchantment: 7 }], damage)).toEqual({
        payout: 900,
        remainingCap: 1100,
      });
    });
    it("applies a deductible to each of two damaged swords -- 500 G each pays 800 G, remaining cap 3200 G (cap 4000 G)", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResultOf(times(2, { type: "sword" }), damage, damage)).toEqual({
        payout: 800,
        remainingCap: 3200,
      });
    });
    it("ignores premium modifiers in the cap -- cursed sword, cap 2000 G", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResultOf([{ type: "sword", cursed: true }], damage)).toEqual({
        payout: 400,
        remainingCap: 1600,
      });
    });
    it("ignores the block discount in the cap -- sword + 3 runes, insurance sum 1750 G, cap 3500 G", () => {
      const items = [{ type: "sword" }, ...times(3, { type: "rune" })];
      const damage = { itemType: "sword", amount: 500 };
      expect(claimResultOf(items, damage)).toEqual({ payout: 400, remainingCap: 3100 });
    });
    it("keeps caps of separate policies independent -- a claim on the first leaves the second's cap untouched", () => {
      const sword = { type: "sword" };
      const damage = { itemType: "sword", amount: 1500 };
      const results = resultsOf([quote(sword), quote(sword), claim(0, damage), claim(1, damage)]);
      expect(results.slice(2)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });
    it("rounds only the final payout -- two halved damages of 901 G pay 701 G", () => {
      const damage = { itemType: "sword", amount: 901 };
      expect(claimResultOf(times(2, { type: "sword", enchantment: 8 }), damage, damage)).toEqual({
        payout: 701,
        remainingCap: 3299,
      });
    });
    it("rejects the whole claim when more swords are damaged than insured by throwing an Error", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(() => claimResultOf([{ type: "sword" }], damage, damage)).toThrow(Error);
    });
    it("rejects a claim for an item of unknown type by throwing an Error", () => {
      const damage = { itemType: "broomstick", amount: 500 };
      expect(() => claimResultOf([{ type: "sword" }], damage)).toThrow(Error);
    });
    it("CLI rejects claims for uninsured items, surplus damages and negative amounts -- non-zero exit status, error on stderr, nothing on stdout", () => {
      const swordDamage = { itemType: "sword", amount: 500 };
      const invalidClaims = [
        claim(0, { itemType: "amulet", amount: 300 }),
        claim(0, swordDamage, swordDamage),
        claim(0, { itemType: "sword", amount: -200 }),
      ];
      for (const invalidClaim of invalidClaims) {
        const steps = [quote({ type: "sword" }), invalidClaim];
        const { status, stdout, stderr } = runCli({ customer: NEWCOMER, steps });
        expect(status).not.toBe(0);
        expect(stdout).toBe("");
        expect(stderr).not.toBe("");
      }
    });
  });
});
