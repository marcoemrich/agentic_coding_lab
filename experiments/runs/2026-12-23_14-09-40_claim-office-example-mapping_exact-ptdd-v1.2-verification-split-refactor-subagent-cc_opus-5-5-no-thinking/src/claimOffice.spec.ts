import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario, type Damage, type QuoteItem, type Scenario } from "./claimOffice.js";

function quote(items: QuoteItem[], yearsWithMHPCO = 0): number {
  const result = runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results[0];
  return (result as { premium: number }).premium;
}

function runCli(input: unknown) {
  const result = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(input), encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

/** A newcomer quotes one policy (step 0) and files each incident as a claim against it. */
function claimScenario(items: QuoteItem[], ...claims: Damage[][]): Scenario {
  return {
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({ op: "claim" as const, policy: 0, incident: { cause: "dragon attack", damages } })),
    ],
  };
}

function runClaimCli(items: QuoteItem[], damages: Damage[]) {
  return runCli(claimScenario(items, damages));
}

function claimOnPolicy(items: QuoteItem[], ...claims: Damage[][]) {
  return runScenario(claimScenario(items, ...claims)).results.slice(1);
}

// Reading: base-premium examples are observed through a newcomer's (0 years, first contract)
// final quote premium = base + item surcharges + 10 % first insurance of policy base + 5 G fee,
// rounded up. Error cases are observed through the CLI: non-zero exit, error text on stderr,
// and no `results` on stdout.

describe("MHPCO claim office", () => {
  it("quote with empty item list -> premium 5 G (only the processing fee)", () => {
    expect(quote([])).toBe(5);
  });
  it("quote a plain sword for a newcomer -> base 100 G -> premium 115 G", () => {
    expect(quote([{ type: "sword" }])).toBe(115);
  });
  it("quote a plain amulet for a newcomer -> base 60 G -> premium 71 G", () => {
    expect(quote([{ type: "amulet" }])).toBe(71);
  });
  it("quote a plain staff for a newcomer -> base 80 G -> premium 93 G", () => {
    expect(quote([{ type: "staff" }])).toBe(93);
  });
  it("quote a plain potion for a newcomer -> base 40 G -> premium 49 G", () => {
    expect(quote([{ type: "potion" }])).toBe(49);
  });
  it("quote 2 runes for a newcomer -> base 50 G -> premium 60 G", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }])).toBe(60);
  });
  it("quote 3 runes for a newcomer -> block base 60 G -> premium 71 G", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
  });
  it("quote 7 runes for a newcomer -> base 175 G -> 197.5 G rounded up to premium 198 G", () => {
    expect(quote(Array.from({ length: 7 }, () => ({ type: "rune" })))).toBe(198);
  });
  it("quote 2 runes + 1 moonstone for a newcomer -> base 75 G (no block, different types) -> premium 88 G", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(88);
  });
  it("quote a cursed steel sword (enchantment 3) for a newcomer -> premium 165 G", () => {
    expect(quote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("quote a sword with exactly enchantment 5 for a newcomer -> high-enchantment surcharge 30 G -> premium 145 G", () => {
    expect(quote([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("quote a sword for a customer with exactly 2 years -> loyalty discount 20 G -> premium 95 G", () => {
    expect(quote([{ type: "sword" }], 2)).toBe(95);
  });
  it("second quote of a sword in a scenario for a newcomer -> follow-up discount 15 G -> premium 100 G", () => {
    const sword: QuoteItem = { type: "sword" };
    const { results } = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [sword] },
        { op: "quote", items: [sword] },
      ],
    });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("claim on a regular steel sword (enchantment 3), damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
    expect(claimOnPolicy([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("claim on an amulet policy, damage 200 G -> payout 100 G, remainingCap 1100 G (cap 2 x 600 G)", () => {
    expect(claimOnPolicy([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 1100 }]);
  });
  it("claim on a staff policy, damage 200 G -> payout 100 G, remainingCap 1500 G (cap 2 x 800 G)", () => {
    expect(claimOnPolicy([{ type: "staff" }], [{ itemType: "staff", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 1500 }]);
  });
  it("claim on a potion policy, damage 200 G -> payout 100 G, remainingCap 700 G (cap 2 x 400 G)", () => {
    expect(claimOnPolicy([{ type: "potion" }], [{ itemType: "potion", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 700 }]);
  });
  it("claim on a rune policy (value 250 G), damage 200 G -> payout 100 G, remainingCap 400 G", () => {
    expect(claimOnPolicy([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 400 }]);
  });
  it("claim on sword + amulet policy damaging sword 500 G and amulet 300 G -> payout 600 G, remainingCap 2600 G (cap 3200 G)", () => {
    expect(
      claimOnPolicy(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("two successive 1500 G claims on a sword -> payouts 1400 G then 600 G, remainingCap 600 G then 0 G", () => {
    const damage = { itemType: "sword", amount: 1500 };
    expect(claimOnPolicy([{ type: "sword" }], [damage], [damage])).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("claim on a steel sword with enchantment 9, damage 1000 G -> payout 400 G (50 % then deductible)", () => {
    expect(
      claimOnPolicy([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]),
    ).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("claim on a sword with enchantment 8, damage 901 G -> 350.5 G rounded down to payout 350 G, remainingCap 1650 G", () => {
    expect(claimOnPolicy([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }])).toEqual([
      { payout: 350, remainingCap: 1650 },
    ]);
  });
  it("CLI processes the schema example (5 years, silver amulet enchantment 2, fire damage 200 G) -> premium 59 G, payout 100 G, remainingCap 1100 G", () => {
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
  it("CLI quote with unknown item type broomstick -> non-zero exit, error on stderr, no results on stdout", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "broomstick" }] }],
    });
    expect(status).not.toBe(0);
    expect(stdout).not.toContain("results");
    expect(stderr).toContain("broomstick");
  });
  it("CLI claim damaging an amulet when only a sword is insured -> non-zero exit, error on stderr", () => {
    const { status, stdout, stderr } = runClaimCli([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }]);
    expect(status).not.toBe(0);
    expect(stdout).not.toContain("results");
    expect(stderr).toContain("amulet");
  });
  it("CLI claim with two sword damages but only one sword insured -> non-zero exit, whole claim rejected", () => {
    const { status, stdout, stderr } = runClaimCli(
      [{ type: "sword" }],
      [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 500 },
      ],
    );
    expect(status).not.toBe(0);
    expect(stdout).not.toContain("results");
    expect(stderr).toContain("sword");
  });
  it("CLI claim with a damage amount of -200 -> non-zero exit, error on stderr", () => {
    const { status, stdout, stderr } = runClaimCli([{ type: "sword" }], [{ itemType: "sword", amount: -200 }]);
    expect(status).not.toBe(0);
    expect(stdout).not.toContain("results");
    expect(stderr).toContain("-200");
  });

  describe("validation", () => {
    it("quote a cursed sword + plain amulet for a newcomer -> curse adds 50 G to 160 G base -> 210 G -> premium 231 G", () => {
      expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });
    it("quote 4 runes for a newcomer -> base 100 G (block requires exactly 3) -> premium 115 G", () => {
      expect(quote(Array.from({ length: 4 }, () => ({ type: "rune" })))).toBe(115);
    });
    it("quote 3 runes + 3 moonstones for a newcomer -> base 120 G (two blocks) -> premium 137 G", () => {
      const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
      const moonstones = Array.from({ length: 3 }, () => ({ type: "moonstone" }));
      expect(quote([...runes, ...moonstones])).toBe(137);
    });
    it("quote a sword with enchantment 4 for a newcomer -> no high-enchantment surcharge -> premium 115 G", () => {
      expect(quote([{ type: "sword", enchantment: 4 }])).toBe(115);
    });
    it("quote a cursed sword with exactly enchantment 5 for a newcomer -> both surcharges -> premium 195 G", () => {
      expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("quote a cursed sword with enchantment 4 for a newcomer -> only curse surcharge -> premium 165 G", () => {
      expect(quote([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("quote a sword for a customer with 1 year -> no loyalty discount -> premium 115 G", () => {
      expect(quote([{ type: "sword" }], 1)).toBe(115);
    });
    it("second quote for a 3-year customer of a cursed steel sword enchantment 7 -> premium 160 G", () => {
      const { results } = runScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [{ type: "amulet" }] },
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("claim on sword + 3 runes policy (insurance sum 1750 G, cap 3500 G), sword damage 200 G -> payout 100 G, remainingCap 3400 G", () => {
      const items = [{ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }];
      expect(claimOnPolicy(items, [{ itemType: "sword", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 3400 }]);
    });
    it("claim on a cursed sword policy (cap 2000 G from unmodified value), damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
      expect(claimOnPolicy([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("claim on two swords (cap 4000 G) damaging both with 1500 G each -> separate deductibles -> payout 2800 G, remainingCap 1200 G", () => {
      const damage = { itemType: "sword", amount: 1500 };
      expect(claimOnPolicy([{ type: "sword" }, { type: "sword" }], [damage, damage])).toEqual([
        { payout: 2800, remainingCap: 1200 },
      ]);
    });
    it("claim on a dragon-material sword with exactly enchantment 8, damage 1000 G -> payout 400 G", () => {
      expect(
        claimOnPolicy([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("claim on a dragon-material sword with enchantment 9, damage 1000 G -> payout 400 G (50 % rule wins)", () => {
      expect(
        claimOnPolicy([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]),
      ).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("claim on a dragon-material sword with enchantment 5, damage 800 G -> payout 700 G", () => {
      expect(
        claimOnPolicy([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }]),
      ).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("CLI claim damaging an item of unknown type -> non-zero exit, error on stderr", () => {
      const { status, stdout, stderr } = runClaimCli([{ type: "sword" }], [{ itemType: "broomstick", amount: 300 }]);
      expect(status).not.toBe(0);
      expect(stdout).not.toContain("results");
      expect(stderr).toContain("broomstick");
    });
  });
});
