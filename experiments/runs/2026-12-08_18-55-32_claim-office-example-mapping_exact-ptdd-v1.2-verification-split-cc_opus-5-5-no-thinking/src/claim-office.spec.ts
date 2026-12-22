import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { type Customer, type Damage, type Item, type Scenario, type Step, processScenario } from "./claim-office.js";

// Error contract (spec: "the CLI exits with a non-zero status code and writes
// an error description to stderr"): chosen reading — the CLI exits with a
// non-zero code, writes a non-empty message to stderr, and writes nothing to
// stdout (no partial `results`).

describe("MHPCO claim office", () => {
  const newcomer = { yearsWithMHPCO: 0 };

  const schemaExample: Scenario = {
    customer: { yearsWithMHPCO: 5 },
    steps: [
      { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
    ],
  };

  function quote(customer: Customer, items: Item[]): number {
    const { results } = processScenario({ customer, steps: [{ op: "quote", items }] });
    return (results[0] as { premium: number }).premium;
  }

  function claimScenario(items: Item[], damages: Damage[]): Scenario {
    const steps: Step[] = [
      { op: "quote", items },
      { op: "claim", policy: 0, incident: { cause: "dragon attack", damages } },
    ];
    return { customer: newcomer, steps };
  }

  function claim(items: Item[], damages: Damage[]): unknown {
    return processScenario(claimScenario(items, damages)).results[1];
  }

  function runCli(scenario: object): { status: number | null; stdout: string; stderr: string } {
    const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
      input: JSON.stringify(scenario),
      encoding: "utf8",
    });
    return { status, stdout, stderr };
  }

  function expectRejected(run: { status: number | null; stdout: string; stderr: string }): void {
    expect(run.status).not.toBe(0);
    expect(run.stderr).not.toBe("");
    expect(run.stdout).toBe("");
  }

  function runes(count: number): Item[] {
    return Array.from({ length: count }, () => ({ type: "rune" }));
  }

  it("quote: empty item list, newcomer -> premium 5 G (only the processing fee)", () => {
    const scenario: Scenario = { customer: newcomer, steps: [{ op: "quote", items: [] }] };
    expect(processScenario(scenario)).toEqual({ results: [{ premium: 5 }] });
  });
  it("quote: plain sword, newcomer -> premium 115 G (100 base + 10 first insurance + 5 fee)", () => {
    expect(quote(newcomer, [{ type: "sword" }])).toBe(115);
  });
  it("quote: plain amulet, newcomer -> premium 71 G (60 base + 6 first insurance + 5 fee)", () => {
    expect(quote(newcomer, [{ type: "amulet" }])).toBe(71);
  });
  it("quote: plain staff, newcomer -> premium 93 G (80 base + 8 first insurance + 5 fee)", () => {
    expect(quote(newcomer, [{ type: "staff" }])).toBe(93);
  });
  it("quote: plain potion, newcomer -> premium 49 G (40 base + 4 first insurance + 5 fee)", () => {
    expect(quote(newcomer, [{ type: "potion" }])).toBe(49);
  });
  it("quote: 2 runes, newcomer -> premium 60 G (50 base + 5 first insurance + 5 fee)", () => {
    expect(quote(newcomer, runes(2))).toBe(60);
  });
  it("quote: 3 runes, newcomer -> premium 71 G (block: 60 base + 6 first insurance + 5 fee)", () => {
    expect(quote(newcomer, runes(3))).toBe(71);
  });
  it("quote: 7 runes, newcomer -> premium 198 G (175 base + 17.5 + 5 = 197.5, rounded up)", () => {
    expect(quote(newcomer, runes(7))).toBe(198);
  });
  it("quote: 2 runes + 1 moonstone, newcomer -> premium 88 G (75 base, no block for different types; 87.5 rounded up)", () => {
    expect(quote(newcomer, [...runes(2), { type: "moonstone" }])).toBe(88);
  });
  it("quote: cursed steel sword enchantment 3, newcomer -> premium 165 G (100 + 50 curse + 10 + 5)", () => {
    expect(quote(newcomer, [{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("quote: cursed sword + plain amulet, newcomer -> premium 231 G (160 base + 50 curse of sword only + 16 first insurance + 5)", () => {
    expect(quote(newcomer, [{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
  });
  it("quote: sword with exactly enchantment 5, newcomer -> premium 145 G (100 + 30 high enchantment + 10 + 5)", () => {
    expect(quote(newcomer, [{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("quote: plain sword, customer with exactly 2 years -> premium 95 G (100 - 20 loyalty + 10 + 5)", () => {
    expect(quote({ yearsWithMHPCO: 2 }, [{ type: "sword" }])).toBe(95);
  });
  it("quote: second quote in scenario, plain sword, newcomer -> premiums 115 G then 100 G (100 + 10 - 15 follow-up + 5)", () => {
    const sword = { op: "quote" as const, items: [{ type: "sword" }] };
    expect(processScenario({ customer: newcomer, steps: [sword, sword] })).toEqual({
      results: [{ premium: 115 }, { premium: 100 }],
    });
  });
  it("claim: regular steel sword enchantment 3, damage 500 G -> payout 400 G, remainingCap 1600 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 3 };
    expect(claim([sword], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("claim: amulet (schema example, 5 years), damage 200 G -> premium 59 G, payout 100 G, remainingCap 1100 G", () => {
    expect(processScenario(schemaExample)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("claim: staff, damage 300 G -> payout 200 G, remainingCap 1400 G (cap 1600)", () => {
    expect(claim([{ type: "staff" }], [{ itemType: "staff", amount: 300 }])).toEqual({ payout: 200, remainingCap: 1400 });
  });
  it("claim: potion, damage 300 G -> payout 200 G, remainingCap 600 G (cap 800)", () => {
    expect(claim([{ type: "potion" }], [{ itemType: "potion", amount: 300 }])).toEqual({ payout: 200, remainingCap: 600 });
  });
  it("claim: rune (insurance value 250 G), damage 200 G -> payout 100 G, remainingCap 400 G", () => {
    expect(claim(runes(1), [{ itemType: "rune", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("claim: steel sword enchantment 9, damage 1000 G -> payout 400 G (50 % then deductible), remainingCap 1600 G", () => {
    const sword = { type: "sword", material: "steel", enchantment: 9 };
    expect(claim([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("claim: sword enchantment 8, damage 901 G -> payout 350 G (350.5 rounded down), remainingCap 1650 G", () => {
    const sword = { type: "sword", enchantment: 8 };
    expect(claim([sword], [{ itemType: "sword", amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("claim: sword, two successive claims of 1500 G -> payout 1400 G / remainingCap 600 G, then payout 600 G / remainingCap 0 G", () => {
    const claimStep: Step = {
      op: "claim",
      policy: 0,
      incident: { cause: "dragon attack", damages: [{ itemType: "sword", amount: 1500 }] },
    };
    const steps: Step[] = [{ op: "quote", items: [{ type: "sword" }] }, claimStep, claimStep];
    expect(processScenario({ customer: newcomer, steps }).results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("cli: schema example on stdin -> exit 0 and stdout {results:[{premium:59},{payout:100,remainingCap:1100}]}", () => {
    const { status, stdout } = runCli(schemaExample);
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("cli: quote with unknown item type broomstick -> non-zero exit, error on stderr, nothing on stdout", () => {
    expectRejected(runCli({ customer: newcomer, steps: [{ op: "quote", items: [{ type: "broomstick" }] }] }));
  });
  it("cli: claim damages an amulet when only a sword is insured -> non-zero exit, error on stderr, nothing on stdout", () => {
    expectRejected(runCli(claimScenario([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }])));
  });
  it("cli: claim has two sword damages but only one sword insured -> non-zero exit, whole claim rejected, error on stderr", () => {
    const damages = [
      { itemType: "sword", amount: 500 },
      { itemType: "sword", amount: 300 },
    ];
    expectRejected(runCli(claimScenario([{ type: "sword" }], damages)));
  });
  it("cli: claim with damage amount -200 -> non-zero exit, error on stderr, nothing on stdout", () => {
    expectRejected(runCli(claimScenario([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])));
  });

  describe("validation", () => {
    it("claim: sword + amulet, dragon attack damages sword 500 G and amulet 300 G -> payout 600 G, remainingCap 2600 G (cap 3200)", () => {
      const damages = [
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ];
      expect(claim([{ type: "sword" }, { type: "amulet" }], damages)).toEqual({ payout: 600, remainingCap: 2600 });
    });
    it("quote: 4 runes, newcomer -> premium 115 G (no block: 100 base + 10 + 5)", () => {
      expect(quote(newcomer, runes(4))).toBe(115);
    });
    it("quote: 3 runes + 3 moonstones, newcomer -> premium 137 G (120 base: two separate blocks + 12 + 5)", () => {
      const moonstones = Array.from({ length: 3 }, () => ({ type: "moonstone" }));
      expect(quote(newcomer, [...runes(3), ...moonstones])).toBe(137);
    });
    it("quote: sword with enchantment 4, newcomer -> premium 115 G (no high-enchantment surcharge)", () => {
      expect(quote(newcomer, [{ type: "sword", enchantment: 4 }])).toBe(115);
    });
    it("quote: cursed sword with exactly enchantment 5, newcomer -> premium 195 G (both surcharges: 100 + 50 + 30 + 10 + 5)", () => {
      expect(quote(newcomer, [{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("quote: cursed sword with enchantment 4, newcomer -> premium 165 G (curse surcharge only)", () => {
      expect(quote(newcomer, [{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("quote: plain sword, customer with 1 year -> premium 115 G (no loyalty discount)", () => {
      expect(quote({ yearsWithMHPCO: 1 }, [{ type: "sword" }])).toBe(115);
    });
    it("quote: integration — 3 years, second quote, cursed steel sword enchantment 7 -> premiums 95 G (first contract, plain sword) then 160 G", () => {
      const steps: Step[] = [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
      ];
      expect(processScenario({ customer: { yearsWithMHPCO: 3 }, steps })).toEqual({
        results: [{ premium: 95 }, { premium: 160 }],
      });
    });
    it("quote: second quote, 1 rune, newcomer -> premium 29 G (25 + 2.5 - 3.75 + 5 = 28.75; fractions kept until final rounding)", () => {
      const steps: Step[] = [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: runes(1) },
      ];
      expect(processScenario({ customer: newcomer, steps }).results[1]).toEqual({ premium: 29 });
    });
    it("claim: moonstone (insurance value 250 G), damage 200 G -> payout 100 G, remainingCap 400 G", () => {
      expect(claim([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("claim: dragon-material sword exactly enchantment 8, damage 1000 G -> payout 400 G, remainingCap 1600 G", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claim([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("claim: dragon-material sword enchantment 9, damage 1000 G -> payout 400 G (50 % rule wins)", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claim([sword], [{ itemType: "sword", amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("claim: dragon-material sword enchantment 5, damage 800 G -> payout 700 G (full reimbursement minus deductible)", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claim([sword], [{ itemType: "sword", amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("claim: policy with two swords, both damaged 500 G each -> payout 800 G, remainingCap 3200 G (cap 4000, deductible per entry)", () => {
      const damages = [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 500 },
      ];
      expect(claim([{ type: "sword" }, { type: "sword" }], damages)).toEqual({ payout: 800, remainingCap: 3200 });
    });
    it("claim: cursed sword (premium 165 G), damage 1500 G -> payout 1400 G, remainingCap 600 G (cap 2000 from unmodified value)", () => {
      const scenario = claimScenario([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 1500 }]);
      expect(processScenario(scenario)).toEqual({ results: [{ premium: 165 }, { payout: 1400, remainingCap: 600 }] });
    });
    it("claim: sword + 3 runes (block), sword damage 500 G -> payout 400 G, remainingCap 3100 G (insurance sum 1750, cap 3500)", () => {
      expect(claim([{ type: "sword" }, ...runes(3)], [{ itemType: "sword", amount: 500 }])).toEqual({ payout: 400, remainingCap: 3100 });
    });
    it("cli: claim damages an item with unknown type -> non-zero exit, error on stderr, nothing on stdout", () => {
      expectRejected(runCli(claimScenario([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }])));
    });
  });
});
