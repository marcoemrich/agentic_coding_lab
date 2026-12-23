import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";
import { describe, expect, it } from "vitest";
import { processScenario, type ClaimStep, type Damage, type Item, type QuoteStep } from "./claim-office.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

function quoteForNewcomer(items: Item[]) {
  return processScenario({ customer: NEWCOMER, steps: [{ op: "quote", items }] });
}

function itemsOf(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function claimOnPolicy(items: Item[], damages: Damage[]) {
  const [, claimResult] = processScenario({
    customer: NEWCOMER,
    steps: [
      { op: "quote", items },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });
  return claimResult;
}

async function runCli(scenario: unknown) {
  const cli = spawn("node_modules/.bin/tsx", ["src/cli.ts"]);
  const exit = new Promise<number | null>((resolve, reject) => {
    cli.on("error", reject);
    cli.on("close", resolve);
  });
  cli.stdin.end(JSON.stringify(scenario));
  const [status, stdout, stderr] = await Promise.all([exit, text(cli.stdout), text(cli.stderr)]);
  return { status, stdout, stderr };
}

async function expectCliToRejectClaim(damages: Damage[], description: RegExp) {
  const { status, stdout, stderr } = await runCli({
    customer: NEWCOMER,
    steps: [
      { op: "quote", items: [{ type: "sword" }] },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ],
  });
  expect(status).not.toBe(0);
  expect(stdout).toBe("");
  expect(stderr).toMatch(description);
}

// Premiums are observed as complete quote results: for a newcomer's first quote that is
// base + item surcharges + 10 % first insurance + 5 G fee.
// Rejections are read as a thrown Error by the domain and as a non-zero exit status by the CLI.
describe("Claim Office", () => {
  it("quotes an empty item list -- premium 5 (only the processing fee)", () => {
    expect(quoteForNewcomer([])).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword at base premium 100 -- premium 115", () => {
    expect(quoteForNewcomer([{ type: "sword" }])).toEqual([{ premium: 115 }]);
  });
  it("quotes an amulet at base premium 60 -- premium 71", () => {
    expect(quoteForNewcomer([{ type: "amulet" }])).toEqual([{ premium: 71 }]);
  });
  it("quotes a staff at base premium 80 -- premium 93", () => {
    expect(quoteForNewcomer([{ type: "staff" }])).toEqual([{ premium: 93 }]);
  });
  it("quotes a potion at base premium 40 -- premium 49", () => {
    expect(quoteForNewcomer([{ type: "potion" }])).toEqual([{ premium: 49 }]);
  });
  it("quotes 2 runes at base premium 50 -- premium 60", () => {
    expect(quoteForNewcomer([{ type: "rune" }, { type: "rune" }])).toEqual([{ premium: 60 }]);
  });
  it("quotes 2 moonstones at base premium 50 -- premium 60", () => {
    expect(quoteForNewcomer([{ type: "moonstone" }, { type: "moonstone" }])).toEqual([{ premium: 60 }]);
  });
  it("quotes 3 runes as a block at base premium 60 -- premium 71", () => {
    expect(quoteForNewcomer([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual([{ premium: 71 }]);
  });
  it("quotes 3 runes + 3 moonstones as two blocks at base premium 120 -- premium 137", () => {
    const items = [...itemsOf("rune", 3), ...itemsOf("moonstone", 3)];
    expect(quoteForNewcomer(items)).toEqual([{ premium: 137 }]);
  });
  it("rounds a premium of 197.5 up (7 runes, base premium 175) -- premium 198", () => {
    expect(quoteForNewcomer(itemsOf("rune", 7))).toEqual([{ premium: 198 }]);
  });
  it("adds a 50 % surcharge for a cursed sword (newcomer integration example) -- premium 165", () => {
    const cursedSword = { type: "sword", material: "steel", enchantment: 3, cursed: true };
    expect(quoteForNewcomer([cursedSword])).toEqual([{ premium: 165 }]);
  });
  it("adds a 30 % surcharge for a sword with exactly enchantment 5 -- premium 145", () => {
    expect(quoteForNewcomer([{ type: "sword", enchantment: 5 }])).toEqual([{ premium: 145 }]);
  });
  it("grants the 20 % loyalty discount at exactly 2 years -- premium 95 for a sword", () => {
    const customer = { yearsWithMHPCO: 2 };
    const results = processScenario({ customer, steps: [{ op: "quote", items: [{ type: "sword" }] }] });
    expect(results).toEqual([{ premium: 95 }]);
  });
  it("grants the 15 % follow-up discount on the second quote -- premium 100 for a sword", () => {
    const quote: QuoteStep = { op: "quote", items: [{ type: "sword" }] };
    const results = processScenario({ customer: NEWCOMER, steps: [quote, quote] });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("rejects a quote with an unknown item type (broomstick) -- throws Error", () => {
    expect(() => quoteForNewcomer([{ type: "broomstick" }])).toThrow(/broomstick/);
  });

  it("pays standard sword damage 500 minus deductible -- payout 400, remaining cap 1600", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("reimburses steel sword enchantment 9 damage 1000 at 50 % -- payout 400", () => {
    const sword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("applies the deductible per damaged item (sword 500, amulet 300), cap 3200 -- payout 600, remaining cap 2600", () => {
    const result = claimOnPolicy([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 500 },
      { itemType: "amulet", amount: 300 },
    ]);
    expect(result).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("rounds a payout of 350.5 down (sword enchantment 8, damage 901) -- payout 350", () => {
    const result = claimOnPolicy([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }]);
    expect(result).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("pays nothing for a damage below the deductible (reading: never negative; sword 50, amulet 300) -- payout 0 + 200", () => {
    const result = claimOnPolicy([{ type: "sword" }, { type: "amulet" }], [
      { itemType: "sword", amount: 50 },
      { itemType: "amulet", amount: 300 },
    ]);
    expect(result).toEqual({ payout: 200, remainingCap: 3000 });
  });
  it("insures a staff at 800 -- cap 1600", () => {
    expect(claimOnPolicy([{ type: "staff" }], [])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it("insures a potion at 400 -- cap 800", () => {
    expect(claimOnPolicy([{ type: "potion" }], [])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it("insures a rune at 250, damage 200 -- payout 100, remaining cap 400", () => {
    const result = claimOnPolicy([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]);
    expect(result).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("insures a moonstone at 250 -- cap 500", () => {
    expect(claimOnPolicy([{ type: "moonstone" }], [])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("exhausts the cap over two successive claims of 1500 -- 1400/600 then 600/0", () => {
    const claim: ClaimStep = {
      op: "claim",
      policy: 0,
      incident: { cause: "dragon attack", damages: [{ itemType: "sword", amount: 1500 }] },
    };
    const results = processScenario({
      customer: NEWCOMER,
      steps: [{ op: "quote", items: [{ type: "sword" }] }, claim, claim],
    });
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("matches two sword damages of 1000 to two distinct swords (enchantment 9 and 3) -- payout 400 + 900 = 1300", () => {
    const swords = [{ type: "sword", enchantment: 9 }, { type: "sword", enchantment: 3 }];
    const damages = [{ itemType: "sword", amount: 1000 }, { itemType: "sword", amount: 1000 }];
    expect(claimOnPolicy(swords, damages)).toEqual({ payout: 1300, remainingCap: 2700 });
  });
  it("rejects damage to an item that is not part of the policy -- throws Error", () => {
    expect(() => claimOnPolicy([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }])).toThrow(/amulet/);
  });
  it("rejects a negative damage amount -- throws Error", () => {
    expect(() => claimOnPolicy([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(/-200/);
  });

  it.concurrent("CLI answers the schema example from stdin on stdout -- premium 59, payout 100, remaining cap 1100", async () => {
    const scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    };
    const { status, stdout, stderr } = await runCli(scenario);
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
    expect(stdout).toBe('{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}\n');
  });
  it.concurrent("CLI rejects an unknown item type -- non-zero exit, error description without stack trace on stderr, empty stdout", async () => {
    const { status, stdout, stderr } = await runCli({
      customer: NEWCOMER,
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/broomstick/);
    expect(stderr).not.toMatch(/^\s+at /m);
  });

  describe("validation", () => {
    it("quotes 4 runes without a block at base premium 100 -- premium 115", () => {
      expect(quoteForNewcomer(itemsOf("rune", 4))).toEqual([{ premium: 115 }]);
    });
    it("quotes 2 runes + 1 moonstone without a block at base premium 75 -- premium 88", () => {
      expect(quoteForNewcomer([...itemsOf("rune", 2), ...itemsOf("moonstone", 1)])).toEqual([{ premium: 88 }]);
    });
    it("quotes 3 swords without a block (blocks are for components only) -- premium 335", () => {
      expect(quoteForNewcomer(itemsOf("sword", 3))).toEqual([{ premium: 335 }]);
    });
    it("applies the cursed surcharge to the cursed item only (cursed sword + amulet) -- premium 231", () => {
      expect(quoteForNewcomer([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual([{ premium: 231 }]);
    });
    it("adds both surcharges for a cursed sword with enchantment 5 -- premium 195", () => {
      expect(quoteForNewcomer([{ type: "sword", enchantment: 5, cursed: true }])).toEqual([{ premium: 195 }]);
    });
    it("adds no enchantment surcharge at enchantment 4 -- premium 115", () => {
      expect(quoteForNewcomer([{ type: "sword", enchantment: 4 }])).toEqual([{ premium: 115 }]);
    });
    it("adds only the curse surcharge for a cursed sword with enchantment 4 -- premium 165", () => {
      expect(quoteForNewcomer([{ type: "sword", enchantment: 4, cursed: true }])).toEqual([{ premium: 165 }]);
    });
    it("grants no loyalty discount at 1 year -- premium 115 for a sword", () => {
      const customer = { yearsWithMHPCO: 1 };
      const results = processScenario({ customer, steps: [{ op: "quote", items: [{ type: "sword" }] }] });
      expect(results).toEqual([{ premium: 115 }]);
    });
    it("grants the follow-up discount on the third quote too -- premium 100 for a sword", () => {
      const quote: QuoteStep = { op: "quote", items: [{ type: "sword" }] };
      const results = processScenario({ customer: NEWCOMER, steps: [quote, quote, quote] });
      expect(results[2]).toEqual({ premium: 100 });
    });
    it("combines all modifiers for a long-standing customer's second contract -- premium 160", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };
      const results = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [{ op: "quote", items: [] }, { op: "quote", items: [cursedSword] }],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("applies the 50 % rule to a dragon-material sword at exactly enchantment 8, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("lets the 50 % rule win over dragon material at enchantment 9, damage 1000 -- payout 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("fully reimburses a dragon-material sword with enchantment 5, damage 800 -- payout 700", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("fully reimburses a steel sword with enchantment 7, damage 1000 -- payout 900", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimOnPolicy([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 900, remainingCap: 1100 });
    });
    it("keeps fractions until the final payout (two enchantment 8 swords, 901 each) -- payout 701", () => {
      const sword = { type: "sword", enchantment: 8 };
      const damage = { itemType: "sword", amount: 901 };
      expect(claimOnPolicy([sword, sword], [damage, damage])).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it("caps two swords at 4000 and applies a deductible to each damage -- payout 800, remaining cap 3200", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimOnPolicy(itemsOf("sword", 2), [damage, damage])).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("bases the cap of a cursed sword on its unmodified value -- cap 2000", () => {
      expect(claimOnPolicy([{ type: "sword", cursed: true }], [])).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it("ignores the block discount in the insurance sum (sword + 3 runes) -- cap 3500", () => {
      expect(claimOnPolicy([{ type: "sword" }, ...itemsOf("rune", 3)], [])).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it("tracks the cap per policy, addressed by quote step index", () => {
      const claimOn = (policy: number, itemType: string, amount: number): ClaimStep => ({
        op: "claim",
        policy,
        incident: { cause: "fire", damages: [{ itemType, amount }] },
      });
      const results = processScenario({
        customer: NEWCOMER,
        steps: [
          { op: "quote", items: [{ type: "sword" }] },
          claimOn(0, "sword", 500),
          { op: "quote", items: [{ type: "amulet" }] },
          claimOn(2, "amulet", 300),
          claimOn(0, "sword", 500),
        ],
      });
      expect([results[1], results[3], results[4]]).toEqual([
        { payout: 400, remainingCap: 1600 },
        { payout: 200, remainingCap: 1000 },
        { payout: 400, remainingCap: 1200 },
      ]);
    });
    it("rejects more damages of a type than the policy covers -- throws Error", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(() => claimOnPolicy([{ type: "sword" }], [damage, damage])).toThrow(/sword/);
    });
    it("rejects damage to an unknown item type -- throws Error", () => {
      expect(() => claimOnPolicy([{ type: "sword" }], [{ itemType: "broomstick", amount: 300 }])).toThrow(/broomstick/);
    });
    it("rejects a claim on a step that created no policy (reading: invalid claims are rejected) -- throws Error", () => {
      const claim: ClaimStep = { op: "claim", policy: 7, incident: { cause: "fire", damages: [] } };
      expect(() => processScenario({ customer: NEWCOMER, steps: [claim] })).toThrow(/7/);
    });
    it.concurrent("CLI rejects damage to an uninsured item -- non-zero exit, stderr description, empty stdout", async () => {
      await expectCliToRejectClaim([{ itemType: "amulet", amount: 300 }], /amulet/);
    });
    it.concurrent("CLI rejects more damages of a type than insured -- non-zero exit, stderr description, empty stdout", async () => {
      const damage = { itemType: "sword", amount: 500 };
      await expectCliToRejectClaim([damage, damage], /sword/);
    });
    it.concurrent("CLI rejects a negative damage amount -- non-zero exit, stderr description, empty stdout", async () => {
      await expectCliToRejectClaim([{ itemType: "sword", amount: -200 }], /-200/);
    });
  });
});
