import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario, type Damage, type Item } from "./claim-office.js";

// Reading of open contracts:
// - Rejections: the domain function `runScenario` throws an Error; the CLI
//   exits with a non-zero status, writes a description to stderr and writes
//   no results to stdout.
// - Final premiums include the policy-wide modifiers and the 5 G fee; a
//   customer with 0 years and a first quote in the scenario is a "newcomer".
//   Every quoted item is a first insurance (+10 % of policy base premium).

function premiumFor(items: Item[], yearsWithMHPCO = 0): number {
  const { results } = runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] });
  return (results[0] as { premium: number }).premium;
}

function claimFor(policyItems: Item[], damages: Damage[]): { payout: number; remainingCap: number } {
  const { results } = runScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items: policyItems },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });
  return results[1] as { payout: number; remainingCap: number };
}

function runCli(input: unknown): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(input), encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function runCliClaim(policyItems: Item[], damages: Damage[]): { status: number | null; stdout: string; stderr: string } {
  return runCli({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items: policyItems },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });
}

function times(count: number, item: Item): Item[] {
  return Array.from({ length: count }, () => ({ ...item }));
}

describe("MHPCO Claim Office", () => {
  it("quote: empty item list -> premium 5 G (only the processing fee)", () => {
    expect(premiumFor([])).toBe(5);
  });
  it("quote: newcomer plain sword (base 100) -> premium 115 G (100 + 10 first insurance + 5 fee)", () => {
    expect(premiumFor([{ type: "sword" }])).toBe(115);
  });
  it("quote: newcomer plain amulet (base 60) -> premium 71 G", () => {
    expect(premiumFor([{ type: "amulet" }])).toBe(71);
  });
  it("quote: newcomer plain staff (base 80) -> premium 93 G", () => {
    expect(premiumFor([{ type: "staff" }])).toBe(93);
  });
  it("quote: newcomer plain potion (base 40) -> premium 49 G", () => {
    expect(premiumFor([{ type: "potion" }])).toBe(49);
  });
  it("quote: newcomer 2 runes (base 50) -> premium 60 G", () => {
    expect(premiumFor(times(2, { type: "rune" }))).toBe(60);
  });
  it("quote: newcomer 3 runes (block, base 60) -> premium 71 G", () => {
    expect(premiumFor(times(3, { type: "rune" }))).toBe(71);
  });
  it("quote: newcomer 4 runes (no block, base 100) -> premium 115 G", () => {
    expect(premiumFor(times(4, { type: "rune" }))).toBe(115);
  });
  it("quote: newcomer 7 runes (base 175) yields 197.5 -> premium 198 G (rounded up)", () => {
    expect(premiumFor(times(7, { type: "rune" }))).toBe(198);
  });
  it("quote: newcomer 2 runes + 1 moonstone (no block, base 75) yields 87.5 -> premium 88 G", () => {
    expect(premiumFor([...times(2, { type: "rune" }), { type: "moonstone" }])).toBe(88);
  });
  it("quote: newcomer cursed steel sword enchantment 3 -> premium 165 G (100 + 50 curse + 10 first + 5)", () => {
    expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("quote: newcomer sword with exactly enchantment 5 -> premium 145 G (100 + 30 high enchantment + 10 + 5)", () => {
    expect(premiumFor([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("quote: customer with exactly 2 years, plain sword -> loyalty applies -> premium 95 G (100 - 20 + 10 + 5)", () => {
    expect(premiumFor([{ type: "sword" }], 2)).toBe(95);
  });
  it("quote: newcomer's second quote, plain sword -> follow-up discount -> premium 100 G (100 + 10 - 15 + 5)", () => {
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "quote", items: [{ type: "sword" }] },
      ],
    });
    expect(results[1]).toEqual({ premium: 100 });
  });
  it("claim: regular steel sword enchantment 3, damage 500 -> payout 400 G, remainingCap 1600 G", () => {
    expect(claimFor([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
  });
  it("claim: rune (insurance value 250), damage 200 -> payout 100 G, remainingCap 400 G", () => {
    expect(claimFor([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("claim: policy sword + amulet (insurance sum 1600, cap 3200), amulet damage 300 -> payout 200 G, remainingCap 3000 G", () => {
    expect(claimFor([{ type: "sword" }, { type: "amulet" }], [{ itemType: "amulet", amount: 300 }])).toEqual({
      payout: 200,
      remainingCap: 3000,
    });
  });
  it("claim: staff (insurance value 800), damage 500 -> payout 400 G, remainingCap 1200 G", () => {
    expect(claimFor([{ type: "staff" }], [{ itemType: "staff", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1200 });
  });
  it("claim: potion (insurance value 400), damage 500 -> payout 400 G, remainingCap 400 G", () => {
    expect(claimFor([{ type: "potion" }], [{ itemType: "potion", amount: 500 }])).toEqual({ payout: 400, remainingCap: 400 });
  });
  it("claim: moonstone (insurance value 250), damage 200 -> payout 100 G, remainingCap 400 G", () => {
    expect(claimFor([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("claim: dragon attack damages sword 500 and amulet 300 -> payout 600 G (deductible per damaged item), remainingCap 2600 G", () => {
    expect(
      claimFor(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("claim: steel sword enchantment 9, damage 1000 -> payout 400 G (50 % then deductible)", () => {
    expect(claimFor([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]).payout).toBe(400);
  });
  it("claim: steel sword enchantment 8, damage 901 yields 350.5 -> payout 350 G (rounded down)", () => {
    expect(claimFor([{ type: "sword", material: "steel", enchantment: 8 }], [{ itemType: "sword", amount: 901 }])).toEqual({
      payout: 350,
      remainingCap: 1650,
    });
  });
  it("claim: sword (cap 2000), two successive claims of 1500 -> payouts 1400 G then 600 G, remainingCap 600 G then 0 G", () => {
    const swordDamage = { op: "claim" as const, policy: 0, incident: { cause: "troll", damages: [{ itemType: "sword", amount: 1500 }] } };
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "sword" }] }, swordDamage, swordDamage],
    });
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("quote: unknown item type ({type: 'broomstick'}) -> throws an Error", () => {
    expect(() => premiumFor([{ type: "broomstick" }])).toThrow(Error);
  });
  it("claim: damage to an amulet when only a sword is insured -> throws an Error naming the amulet", () => {
    expect(() => claimFor([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }])).toThrow(/amulet/);
  });
  it("claim: damage entry with amount -200 -> throws an Error naming the amount", () => {
    expect(() => claimFor([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(/-200/);
  });
  it("claim: two sword damages but only one sword insured -> throws an Error naming the sword (whole claim rejected)", () => {
    expect(() =>
      claimFor(
        [{ type: "sword" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "sword", amount: 300 },
        ],
      ),
    ).toThrow(/sword/);
  });
  it("cli: schema example (5 years, silver amulet enchantment 2, fire damage 200) -> stdout {results:[{premium:59},{payout:100,remainingCap:1100}]}", () => {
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
  it("cli: quote with unknown item type -> non-zero exit, error on stderr, no results on stdout", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/broomstick/);
    expect(stdout).not.toContain("results");
  });

  describe("validation", () => {
    it("quote: newcomer 3 runes + 3 moonstones (two blocks, base 120) -> premium 137 G -- relies on per-type block test (2 runes + 1 moonstone)", () => {
    expect(premiumFor([...times(3, { type: "rune" }), ...times(3, { type: "moonstone" })])).toBe(137);
  });
    it("quote: newcomer sword enchantment 4 -> no high-enchantment surcharge -> premium 115 G -- relies on enchantment 5 test", () => {
    expect(premiumFor([{ type: "sword", enchantment: 4 }])).toBe(115);
  });
    it("quote: newcomer cursed sword enchantment 5 -> both surcharges -> premium 195 G -- relies on curse and enchantment tests", () => {
    expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
  });
    it("quote: newcomer cursed sword enchantment 4 -> only curse -> premium 165 G -- relies on curse and enchantment tests", () => {
    expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
  });
    it("quote: newcomer cursed sword + plain amulet -> base 160, curse 50 -> 210, +16 first, +5 -> premium 231 G -- relies on per-item curse test", () => {
    expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
  });
    it("quote: customer with 1 year, plain sword -> no loyalty -> premium 115 G -- relies on loyalty test", () => {
    expect(premiumFor([{ type: "sword" }], 1)).toBe(115);
  });
    it("quote: integration 3 years, second quote, cursed steel sword enchantment 7 -> premium 160 G -- relies on all modifier tests", () => {
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
      ],
    });
    expect(results[1]).toEqual({ premium: 160 });
  });
    it("quote: newcomer's second quote, 7 runes yields 171.25 -> premium 172 G (rounded up, not to nearest) -- relies on rounding and follow-up tests", () => {
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "amulet" }] },
        { op: "quote", items: times(7, { type: "rune" }) },
      ],
    });
    expect(results[1]).toEqual({ premium: 172 });
  });
    it("claim: dragon-material sword enchantment 9, damage 1000 -> payout 400 G (50 % rule wins) -- relies on enchantment clause test", () => {
    expect(claimFor([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]).payout).toBe(400);
  });
    it("claim: dragon-material sword enchantment 5, damage 800 -> payout 700 G -- relies on standard reimbursement test", () => {
    expect(claimFor([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]).payout).toBe(700);
  });
    it("claim: dragon-material sword exactly enchantment 8, damage 1000 -> payout 400 G -- relies on enchantment clause test", () => {
    expect(claimFor([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]).payout).toBe(400);
  });
    it("claim: cursed sword (premium 165), damage 1500 -> payout 1400 G, remainingCap 600 G (cap from insurance value 2000) -- relies on cap tests", () => {
    expect(claimFor([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 1500 }])).toEqual({ payout: 1400, remainingCap: 600 });
  });
    it("claim: policy of two swords (cap 4000), both damaged 500 -> payout 800 G, remainingCap 3200 G -- relies on per-damage deductible and insurance sum tests", () => {
    expect(claimFor(times(2, { type: "sword" }), times(2, { type: "sword" }).map(() => ({ itemType: "sword", amount: 500 })))).toEqual({
      payout: 800,
      remainingCap: 3200,
    });
  });
    it("claim: policy sword + 3 runes (insurance sum 1750, cap 3500), sword damage 500 -> payout 400 G, remainingCap 3100 G -- relies on insurance sum tests", () => {
    expect(claimFor([{ type: "sword" }, ...times(3, { type: "rune" })], [{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 400,
      remainingCap: 3100,
    });
  });
    it("claim: damage entry with unknown item type -> throws an Error -- relies on item-not-in-policy test", () => {
    expect(() => claimFor([{ type: "sword" }], [{ itemType: "broomstick", amount: 300 }])).toThrow(/broomstick/);
  });
    it("cli: claim with damage to an item not in the policy -> non-zero exit, error on stderr -- relies on cli error test", () => {
    const { status, stderr } = runCliClaim([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }]);
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/amulet/);
  });
    it("cli: claim with amount -200 -> non-zero exit, error on stderr -- relies on cli error test", () => {
    const { status, stderr } = runCliClaim([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]);
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/-200/);
  });
    it("cli: claim with more sword damages than insured swords -> non-zero exit, error on stderr -- relies on cli error test", () => {
    const { status, stdout, stderr } = runCliClaim(
      [{ type: "sword" }],
      [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 300 },
      ],
    );
    expect(status).not.toBe(0);
    expect(stderr).toMatch(/sword/);
    expect(stdout).not.toContain("results");
  });
  });
});
