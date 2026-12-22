import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { runScenario, type Scenario, type Step } from "./scenario.js";
import { computePremium, policyInsuranceSum, type Item } from "./pricing.js";

const copies = (type: string, count: number): Item[] =>
  Array.from({ length: count }, () => ({ type }));

const quote = (items: Item[], years = 0, contractIndex = 0): number =>
  computePremium(items, { yearsWithMHPCO: years }, contractIndex);

const claim = (
  items: Item[],
  damages: { itemType: string; amount: number }[],
): { payout: number; remainingCap: number } => {
  const scenario: Scenario = {
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "dragon attack", damages },
      },
    ],
  };
  return runScenario(scenario).results[1] as {
    payout: number;
    remainingCap: number;
  };
};

const runCli = (steps: Step[], years = 0) =>
  spawnSync("./claim-office", {
    input: JSON.stringify({ customer: { yearsWithMHPCO: years }, steps }),
    encoding: "utf8",
  });

describe("premium: base prices", () => {
  it("charges the price-list base premium plus fee for a first contract", () => {
    expect(quote([{ type: "sword" }])).toBe(115);
    expect(quote([{ type: "amulet" }])).toBe(71);
    expect(quote([{ type: "staff" }])).toBe(93);
    expect(quote([{ type: "potion" }])).toBe(49);
  });

  it("charges only the processing fee for an empty list", () => {
    expect(quote([])).toBe(5);
  });

  it("insures components at 250 G each", () => {
    expect(policyInsuranceSum(copies("rune", 2))).toBe(500);
    expect(policyInsuranceSum(copies("moonstone", 3))).toBe(750);
  });
});

describe("premium: component blocks", () => {
  it("applies the block price to exactly three alike components", () => {
    expect(quote(copies("rune", 2))).toBe(60);
    expect(quote(copies("rune", 3))).toBe(71);
  });

  it("does not apply the block price to four or seven alike components", () => {
    expect(quote(copies("rune", 4))).toBe(115);
    expect(quote(copies("rune", 7))).toBe(198);
  });

  it("treats different component types as not alike", () => {
    expect(quote([...copies("rune", 2), { type: "moonstone" }])).toBe(88);
    expect(quote([...copies("rune", 3), ...copies("moonstone", 3)])).toBe(137);
  });
});

describe("premium: modifiers", () => {
  it("adds 50 % for cursed items, scoped to the item", () => {
    expect(quote([{ type: "sword", cursed: true }])).toBe(165);
    expect(quote([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
  });

  it("adds 30 % from enchantment level 5 onwards", () => {
    expect(quote([{ type: "sword", enchantment: 4 }])).toBe(115);
    expect(quote([{ type: "sword", enchantment: 5 }])).toBe(145);
    expect(quote([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
  });

  it("grants the loyalty discount from exactly two years", () => {
    expect(quote([{ type: "sword" }], 1)).toBe(115);
    expect(quote([{ type: "sword" }], 2)).toBe(95);
  });

  it("discounts every contract after the first by 15 %", () => {
    // 100 base * (1 + 0.10 initial - 0.15 follow-up) + 5 fee = 100
    expect(quote([{ type: "sword" }], 0, 1)).toBe(100);
    expect(quote([{ type: "sword", enchantment: 7, cursed: true }], 3, 1)).toBe(160);
  });
});

describe("claims: reimbursement", () => {
  it("reimburses standard damage minus one deductible per damaged item", () => {
    expect(claim([{ type: "sword", enchantment: 3 }], [{ itemType: "sword", amount: 500 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
    expect(
      claim(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      ),
    ).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it("reimburses high-enchantment damage at 50 %, even for dragon material", () => {
    expect(claim([{ type: "sword", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }])).toEqual({
      payout: 400,
      remainingCap: 1600,
    });
    expect(
      claim([{ type: "sword", material: "dragon", enchantment: 9 }], [
        { itemType: "sword", amount: 1000 },
      ]),
    ).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it("reimburses dragon material in full below the enchantment threshold", () => {
    expect(
      claim([{ type: "sword", material: "dragon", enchantment: 5 }], [
        { itemType: "sword", amount: 800 },
      ]),
    ).toEqual({ payout: 700, remainingCap: 1300 });
  });

  it("pays nothing when the damage does not exceed the deductible", () => {
    expect(claim([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual({
      payout: 0,
      remainingCap: 2000,
    });
  });

  it("rounds a fractional payout down in the MHPCO's favor", () => {
    expect(claim([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }])).toEqual({
      payout: 350,
      remainingCap: 1650,
    });
  });
});

describe("claims: cap", () => {
  it("caps the total payout at twice the insurance sum", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fall", damages: [{ itemType: "sword", amount: 1500 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "again", damages: [{ itemType: "sword", amount: 1500 }] },
        },
      ],
    };
    expect(runScenario(scenario).results).toEqual([
      { premium: 115 },
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it("counts component blocks at their insurance value, not their premium", () => {
    expect(claim([{ type: "sword" }, ...copies("rune", 3)], [])).toEqual({
      payout: 0,
      remainingCap: 3500,
    });
  });
});

describe("cli", () => {
  it("writes results in step order", () => {
    const result = runCli([
      { op: "quote", items: [{ type: "sword" }] },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: 500 }] },
      },
    ]);
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({
      results: [{ premium: 115 }, { payout: 400, remainingCap: 1600 }],
    });
  });

  it("rejects an unknown item type", () => {
    const result = runCli([{ op: "quote", items: [{ type: "broomstick" }] }]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe("");
    expect(result.stdout).toBe("");
  });

  it("rejects a claim for an item that is not insured", () => {
    const result = runCli([
      { op: "quote", items: [{ type: "sword" }] },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
      },
    ]);
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
  });

  it("rejects a negative damage amount", () => {
    const result = runCli([
      { op: "quote", items: [{ type: "sword" }] },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] },
      },
    ]);
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
  });
});
