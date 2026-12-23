import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario } from "./office.js";

const quote = (...items: Array<{ type: string; material?: string; enchantment?: number; cursed?: boolean }>) => ({ op: "quote" as const, items });
const damage = (itemType: string, amount: number) => ({ itemType, amount });
const claim = (policy: number, ...damages: ReturnType<typeof damage>[]) => ({ op: "claim" as const, policy, incident: { cause: "dragon attack", damages } });
const item = (type: string) => ({ type });

function expectCliRejection(steps: unknown[]) {
  const result = spawnSync("./claim-office", [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps }),
    encoding: "utf8",
  });
  expect(result.error).toBeUndefined();
  expect(result.status).toEqual(expect.any(Number));
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
}

describe("MHPCO claim-office", () => {
  it("D1 empty quote costs only 5 G", () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [] }],
    };

    expect(runScenario(scenario)).toEqual({ results: [{ premium: 5 }] });
  });
  it("D2 sword first insurance costs 115 G on a 100 G base", () => {
    expect(runScenario({ steps: [{ op: "quote", items: [{ type: "sword" }] }] }).results).toEqual([{ premium: 115 }]);
  });
  it("D3 main-item price list gives amulet 71 G, staff 93 G, potion 49 G", () => {
    const premiums = ["amulet", "staff", "potion"].map(type =>
      runScenario({ steps: [{ op: "quote", items: [{ type }] }] }).results[0]);
    expect(premiums).toEqual([{ premium: 71 }, { premium: 93 }, { premium: 49 }]);
  });
  it("D4 two runes cost 50 G base, 60 G quoted", () => {
    expect(runScenario({ steps: [{ op: "quote", items: [{ type: "rune" }, { type: "rune" }] }] }).results).toEqual([{ premium: 60 }]);
  });
  it("D5 exactly three runes cost 60 G base, 71 G quoted", () => {
    const items = Array.from({ length: 3 }, () => ({ type: "rune" }));
    expect(runScenario({ steps: [{ op: "quote", items }] }).results).toEqual([{ premium: 71 }]);
  });
  it("D6 unknown quote item exits nonzero with stderr and no stdout", () => {
    expectCliRejection([{ op: "quote", items: [{ type: "broomstick" }] }]);
  });
  it("D7 newcomer cursed sword costs 165 G", () => {
    const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [{ type: "sword", cursed: true }] }] };
    expect(runScenario(scenario).results).toEqual([{ premium: 165 }]);
  });
  it("D8 cursed enchantment-5 sword stacks both surcharges for 195 G", () => {
    const items = [{ type: "sword", cursed: true, enchantment: 5 }];
    expect(runScenario({ steps: [{ op: "quote", items }] }).results).toEqual([{ premium: 195 }]);
  });
  it("D9 exactly two years qualifies for loyalty, giving sword premium 95 G", () => {
    const scenario = { customer: { yearsWithMHPCO: 2 }, steps: [{ op: "quote", items: [{ type: "sword" }] }] };
    expect(runScenario(scenario).results).toEqual([{ premium: 95 }]);
  });
  it("D10 all follow-up contracts retain assessment but cost 100 G for a sword", () => {
    const steps = Array.from({ length: 3 }, () => ({ op: "quote", items: [{ type: "sword" }] }));
    expect(runScenario({ steps }).results).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
  });
  it("D11 fractional 197.5 G final premium rounds up to 198 G", () => {
    const items = ["sword", "rune", "rune", "moonstone"].map(type => ({ type }));
    expect(runScenario({ steps: [{ op: "quote", items }] }).results).toEqual([{ premium: 198 }]);
  });
  it("D12 regular sword damage 500 G pays 400 G, leaving 1600 G", () => {
    const steps = [
      { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3 }] },
      { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] } },
    ];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("D13 sword and amulet damage pays 600 G with separate deductibles, leaving 2600 G", () => {
    const steps = [quote(item("sword"), item("amulet")), claim(0, damage("sword", 500), damage("amulet", 300))];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it("D14 enchantment 8 halves dragon sword damage before deductible, paying 400 G", () => {
    const steps = [quote({ type: "sword", material: "dragon", enchantment: 8 }), claim(0, damage("sword", 1000))];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("D15 fractional damage reimbursement is rounded down only after summing, paying 350 G", () => {
    const steps = [quote({ type: "sword", enchantment: 8 }), claim(0, damage("sword", 901))];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("D16 successive sword claims pay 1400 G then 600 G then 0 G, leaving no cap", () => {
    const event = claim(0, damage("sword", 1500));
    const steps = [quote(item("sword")), event, event, event];
    expect(runScenario({ steps }).results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it("D17 two sword entries match two insured swords, with 4000 G initial cap", () => {
    const steps = [quote({ type: "sword", enchantment: 8 }, item("sword")), claim(0, damage("sword", 1000), damage("sword", 1000))];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 1300, remainingCap: 2700 });
  });
  it("D18 damage to an uninsured amulet exits nonzero with stderr and no stdout", () => {
    expectCliRejection([quote(item("sword")), claim(0, damage("amulet", 300))]);
  });
  it("D19 negative damage exits nonzero with stderr and no stdout", () => {
    expectCliRejection([quote(item("sword")), claim(0, damage("sword", -200))]);
  });
  it("D20 damage below the deductible pays 0 G without reducing cap", () => {
    const steps = [quote(item("sword")), claim(0, damage("sword", 60))];
    expect(runScenario({ steps }).results[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });
  describe("validation", () => {
    it("V1 four runes cost 100 G base, 115 G quoted", () => {
      const items = Array.from({ length: 4 }, () => item("rune"));
      expect(runScenario({ steps: [quote(...items)] }).results).toEqual([{ premium: 115 }]);
    });
    it("V2 seven runes cost 175 G base, 198 G quoted", () => {
      const items = Array.from({ length: 7 }, () => item("rune"));
      expect(runScenario({ steps: [quote(...items)] }).results).toEqual([{ premium: 198 }]);
    });
    it("V3 two runes and a moonstone cost 75 G base, 88 G quoted", () => {
      const steps = [quote(item("rune"), item("rune"), item("moonstone"))];
      expect(runScenario({ steps }).results).toEqual([{ premium: 88 }]);
    });
    it("V4 three runes and three moonstones cost 120 G base, 137 G quoted", () => {
      const items = ["rune", "moonstone", "rune", "moonstone", "rune", "moonstone"].map(item);
      expect(runScenario({ steps: [quote(...items)] }).results).toEqual([{ premium: 137 }]);
    });
    it("V5 cursed sword plus plain amulet has 160 G base, 231 G quoted", () => {
      const steps = [quote({ type: "sword", cursed: true }, item("amulet"))];
      expect(runScenario({ steps }).results).toEqual([{ premium: 231 }]);
    });
    it("V6 cursed enchantment-4 sword costs 165 G and plain enchantment-4 sword costs 115 G", () => {
      for (const [cursed, premium] of [[true, 165], [false, 115]] as const) {
        expect(runScenario({ steps: [quote({ type: "sword", enchantment: 4, cursed })] }).results).toEqual([{ premium }]);
      }
    });
    it("V7 long-standing customer's cursed enchanted second sword contract costs 160 G", () => {
      const steps = [quote(item("sword")), quote({ type: "sword", material: "steel", enchantment: 7, cursed: true })];
      expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps }).results[1]).toEqual({ premium: 160 });
    });
    it("V8 rune damage 200 G pays 100 G, leaving 400 G", () => {
      const steps = [quote(item("rune")), claim(0, damage("rune", 200))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("V9 dragon enchantment-9 sword damage 1000 G pays 400 G", () => {
      const steps = [quote({ type: "sword", material: "dragon", enchantment: 9 }), claim(0, damage("sword", 1000))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("V10 dragon enchantment-5 sword damage 800 G pays 700 G", () => {
      const steps = [quote({ type: "sword", material: "dragon", enchantment: 5 }), claim(0, damage("sword", 800))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it("V11 steel enchantment-9 sword damage 1000 G pays 400 G", () => {
      const steps = [quote({ type: "sword", material: "steel", enchantment: 9 }), claim(0, damage("sword", 1000))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("V12 cursed sword premium 165 G leaves the initial cap at 2000 G", () => {
      const steps = [quote({ type: "sword", cursed: true }), claim(0, damage("sword", 100))];
      expect(runScenario({ steps }).results).toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it("V13 sword and three runes retain 1750 G insurance sum and 3500 G cap", () => {
      const steps = [quote(item("sword"), item("rune"), item("rune"), item("rune")), claim(0, damage("sword", 100))];
      expect(runScenario({ steps }).results).toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it("V14 two records for one insured sword exit nonzero with stderr and no stdout", () => {
      expectCliRejection([quote(item("sword")), claim(0, damage("sword", 500), damage("sword", 300))]);
    });
    it("V15 unknown damaged item exits nonzero with stderr and no stdout", () => {
      expectCliRejection([quote(item("sword")), claim(0, damage("broomstick", 200))]);
    });
    it("V16 schema example gives 59 G premium, 100 G payout and 1100 G remaining", () => {
      const scenario = {
        customer: { yearsWithMHPCO: 5 },
        steps: [
          quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [damage("amulet", 200)] } },
        ],
      };
      const result = spawnSync("./claim-office", [], { input: JSON.stringify(scenario), encoding: "utf8" });
      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
      expect(result.stderr).toBe("");
      expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it("V17 staff has 800 G insurance value and 1600 G cap", () => {
      const steps = [quote(item("staff")), claim(0, damage("staff", 200))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 100, remainingCap: 1500 });
    });
    it("V18 potion has 400 G insurance value and 800 G cap", () => {
      const steps = [quote(item("potion")), claim(0, damage("potion", 200))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 100, remainingCap: 700 });
    });
    it("V19 moonstone has 250 G insurance value and 500 G cap", () => {
      const steps = [quote(item("moonstone")), claim(0, damage("moonstone", 200))];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("V20 interleaved claims use earlier quote step index and independent caps", () => {
      const steps = [
        quote(item("sword")), claim(0, damage("sword", 1500)), quote(item("amulet")),
        claim(0, damage("sword", 1500)), claim(2, damage("amulet", 300)),
      ];
      expect(runScenario({ steps }).results).toEqual([
        { premium: 115 }, { payout: 1400, remainingCap: 600 }, { premium: 62 },
        { payout: 600, remainingCap: 0 }, { payout: 200, remainingCap: 1000 },
      ]);
    });
    it("V21 policy-wide modifiers use base before item surcharges on multi-item policies", () => {
      const steps = [quote(item("potion")), quote({ type: "sword", cursed: true, enchantment: 5 }, item("amulet"))];
      expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps }).results[1]).toEqual({ premium: 205 });
    });
    it("V22 fractions from two high-enchantment damages combine before final rounding", () => {
      const steps = [
        quote({ type: "sword", enchantment: 8 }, { type: "amulet", enchantment: 8 }),
        claim(0, damage("sword", 551), damage("amulet", 551)),
      ];
      expect(runScenario({ steps }).results[1]).toEqual({ payout: 351, remainingCap: 2849 });
    });
  });
});
