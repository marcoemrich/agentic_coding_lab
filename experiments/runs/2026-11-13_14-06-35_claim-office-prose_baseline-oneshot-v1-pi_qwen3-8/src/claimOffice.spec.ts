import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createPolicy,
  processClaim,
  quotePremium,
  runScenario,
  type Customer,
  type ItemInput,
  type Scenario,
} from "./claimOffice.js";

const here = dirname(fileURLToPath(import.meta.url));
const NEW_CUSTOMER: Customer = { yearsWithMHPCO: 0 };

const item = (type: string, extra: Partial<ItemInput> = {}): ItemInput => ({
  type,
  ...extra,
});

describe("quotePremium — price list and first insurance", () => {
  it("quotes a plain sword for a new customer", () => {
    // 100 + 10% initial assessment = 110, + 5 fee
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 1)).toBe(115);
  });

  it("quotes amulet, staff and potion at list prices plus assessment and fee", () => {
    expect(quotePremium(NEW_CUSTOMER, [item("amulet")], 1)).toBe(71);
    expect(quotePremium(NEW_CUSTOMER, [item("staff")], 1)).toBe(93);
    expect(quotePremium(NEW_CUSTOMER, [item("potion")], 1)).toBe(49);
  });

  it("sums several main items before applying percentage adjustments", () => {
    // (100 + 60) * 1.10 = 176, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("sword"), item("amulet")], 1)).toBe(181);
  });

  it("prices single components at 25 G", () => {
    // 2 * 25 + 10% = 55, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("rune"), item("moonstone")], 1)).toBe(60);
  });

  it("offers a building block of exactly 3 alike components at 60 G", () => {
    // 60 * 1.10 = 66, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("rune"), item("rune"), item("rune")], 1)).toBe(71);
  });

  it("does not apply the block price to four alike components", () => {
    // 4 * 25 = 100; * 1.10 = 110, + 5
    const four = Array.from({ length: 4 }, () => item("rune"));
    expect(quotePremium(NEW_CUSTOMER, four, 1)).toBe(115);
  });

  it("does not mix different component types into one block", () => {
    // (25 + 25 + 25) * 1.10 = 82.5 -> 83, + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("rune"), item("rune"), item("moonstone")], 1),
    ).toBe(88);
  });
});

describe("quotePremium — item risk surcharges", () => {
  it("adds a 50 % surcharge for cursed items", () => {
    // 100 + 50 + 10 = 160, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("sword", { cursed: true })], 1)).toBe(165);
  });

  it("adds a 30 % surcharge for enchantment level >= 5", () => {
    // 100 + 30 + 10 = 140, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("sword", { enchantment: 5 })], 1)).toBe(145);
  });

  it("does not add the enchantment surcharge below level 5", () => {
    expect(quotePremium(NEW_CUSTOMER, [item("sword", { enchantment: 4 })], 1)).toBe(115);
  });

  it("stacks cursed and highly enchanted surcharges additively", () => {
    // 100 + 50 + 30 + 10 = 190, + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { cursed: true, enchantment: 7 })], 1),
    ).toBe(195);
  });

  it("applies surcharges per item only", () => {
    // (100 + 40) + 50 cursed + 10% of 140 = 204, + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { cursed: true }), item("potion")], 1),
    ).toBe(209);
  });

  it("does not charge extra premium for dragon material", () => {
    expect(
      quotePremium(NEW_CUSTOMER, [item("sword", { material: "dragon" })], 1),
    ).toBe(115);
  });
});

describe("quotePremium — customer adjustments", () => {
  it("grants a 20 % loyalty discount from 2 years on", () => {
    // 40 - 8 + 4 = 36, + 5
    expect(quotePremium({ yearsWithMHPCO: 2 }, [item("potion")], 1)).toBe(41);
  });

  it("does not grant the loyalty discount below 2 years", () => {
    // 40 + 4 = 44, + 5
    expect(quotePremium({ yearsWithMHPCO: 1 }, [item("potion")], 1)).toBe(49);
  });

  it("grants a 15 % discount on each contract after the first", () => {
    // 100 + 10 - 15 = 95, + 5
    expect(quotePremium(NEW_CUSTOMER, [item("sword")], 2)).toBe(100);
  });

  it("combines loyalty, surcharges and follow-up discount against the base", () => {
    // 100 + 50 + 30 - 20 + 10 - 15 = 155, + 5
    expect(
      quotePremium({ yearsWithMHPCO: 3 }, [item("sword", { cursed: true, enchantment: 7 })], 2),
    ).toBe(160);
  });

  it("rounds to whole G up in the MHPCO's favor before the fee", () => {
    // 75 * 1.10 = 82.5 -> 83, + 5
    expect(
      quotePremium(NEW_CUSTOMER, [item("rune"), item("rune"), item("moonstone")], 1),
    ).toBe(88);
    // 175 - 5% * 175 = 166.25 -> 167, + 5
    const seven = Array.from({ length: 7 }, () => item("rune"));
    expect(quotePremium({ yearsWithMHPCO: 1 }, seven, 2)).toBe(172);
  });
});

describe("processClaim", () => {
  it("pays the damage minus the 100 G deductible per damaged item", () => {
    const policy = createPolicy([item("sword")]);
    expect(processClaim(policy, { cause: "fire", damages: [{ itemType: "sword", amount: 300 }] }))
      .toEqual({ payout: 200, remainingCap: 1800 });
  });

  it("pays nothing when a damage does not exceed the deductible", () => {
    const policy = createPolicy([item("sword")]);
    expect(processClaim(policy, { cause: "scratch", damages: [{ itemType: "sword", amount: 80 }] }))
      .toEqual({ payout: 0, remainingCap: 2000 });
    expect(processClaim(policy, { cause: "scratch", damages: [{ itemType: "sword", amount: 100 }] }))
      .toEqual({ payout: 0, remainingCap: 2000 });
  });

  it("applies the deductible to every damaged item in an event", () => {
    const policy = createPolicy([item("sword"), item("amulet")]);
    // (500 - 100) + (300 - 100) = 600; cap 2 * (1000 + 600) = 3200
    expect(
      processClaim(policy, {
        cause: "dragon attack",
        damages: [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 300 },
        ],
      }),
    ).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it("reimburses damage to enchantment >= 8 items at 50 %", () => {
    const policy = createPolicy([item("sword", { enchantment: 9 })]);
    // 1000 * 0.5 - 100 = 400; cap 2000
    expect(processClaim(policy, { cause: "fire", damages: [{ itemType: "sword", amount: 1000 }] }))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });

  it("reimburses enchantment level 7 items fully", () => {
    const policy = createPolicy([item("staff", { enchantment: 7 })]);
    expect(processClaim(policy, { cause: "spell mishap", damages: [{ itemType: "staff", amount: 500 }] }))
      .toEqual({ payout: 400, remainingCap: 1200 });
  });

  it("reimburses dragon material items fully", () => {
    const policy = createPolicy([item("sword", { material: "dragon", enchantment: 3 })]);
    expect(processClaim(policy, { cause: "fall", damages: [{ itemType: "sword", amount: 800 }] }))
      .toEqual({ payout: 700, remainingCap: 1300 });
  });

  it("applies the 50 % clause over dragon material when enchantment >= 8", () => {
    const policy = createPolicy([item("sword", { material: "dragon", enchantment: 9 })]);
    expect(processClaim(policy, { cause: "spell mishap", damages: [{ itemType: "sword", amount: 1000 }] }))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });

  it("rounds fractional reimbursements down in the MHPCO's favor", () => {
    const policy = createPolicy([item("staff", { enchantment: 8 })]);
    // floor(301 * 0.5) - 100 = 50
    expect(processClaim(policy, { cause: "spell mishap", damages: [{ itemType: "staff", amount: 301 }] }))
      .toEqual({ payout: 50, remainingCap: 1550 });
  });

  it("caps the total payout at twice the insurance sum", () => {
    const policy = createPolicy([item("sword")]); // cap 2000
    expect(processClaim(policy, { cause: "fall", damages: [{ itemType: "sword", amount: 1500 }] }))
      .toEqual({ payout: 1400, remainingCap: 600 });
    expect(processClaim(policy, { cause: "second fall", damages: [{ itemType: "sword", amount: 1500 }] }))
      .toEqual({ payout: 600, remainingCap: 0 });
  });

  it("matches damages to same-type insured items one by one", () => {
    const policy = createPolicy([item("sword"), item("sword")]);
    // (1500 - 100) + (800 - 100) = 2100; cap 4000
    expect(
      processClaim(policy, {
        cause: "dragon attack",
        damages: [
          { itemType: "sword", amount: 1500 },
          { itemType: "sword", amount: 800 },
        ],
      }),
    ).toEqual({ payout: 2100, remainingCap: 1900 });
  });

  it("counts components at 250 G each toward the insurance sum", () => {
    const policy = createPolicy([item("staff"), item("amulet"), item("rune"), item("rune"), item("rune")]);
    // sum 800 + 600 + 750 = 2150, cap 4300
    expect(policy.insuranceSum).toBe(2150);
    expect(policy.remainingCap).toBe(4300);
  });
});

describe("runScenario", () => {
  it("counts contracts across quote steps", () => {
    const results = runScenario({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: "quote", items: [item("potion")] },
        { op: "quote", items: [item("sword", { cursed: true, enchantment: 7 })] },
      ],
    });
    expect(results).toEqual([{ premium: 41 }, { premium: 160 }]);
  });

  it("keeps separate caps for separate policies", () => {
    const results = runScenario({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [item("sword", { cursed: true, enchantment: 5 }), item("amulet"), item("potion")],
        },
        { op: "quote", items: [item("staff", { material: "dragon", enchantment: 7 })] },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "dragon attack",
            damages: [
              { itemType: "sword", amount: 1500 },
              { itemType: "amulet", amount: 400 },
            ],
          },
        },
        {
          op: "claim",
          policy: 1,
          incident: { cause: "spell mishap", damages: [{ itemType: "staff", amount: 500 }] },
        },
      ],
    });
    expect(results).toEqual([
      { premium: 265 },
      { premium: 89 },
      { payout: 1700, remainingCap: 2300 },
      { payout: 400, remainingCap: 1200 },
    ]);
  });

  it("handles an empty steps array", () => {
    expect(runScenario({ customer: NEW_CUSTOMER, steps: [] })).toEqual([]);
  });
});

describe("golden verification scenarios", () => {
  const scenarioDir = join(here, "..", "scenarios");
  const names = readdirSync(scenarioDir)
    .filter((f) => f.endsWith(".input.json"))
    .sort();

  it.each(names)("%s", (file) => {
    const base = file.replace(/\.input\.json$/, "");
    const input = JSON.parse(readFileSync(join(scenarioDir, file), "utf8")) as Scenario;
    const expected = JSON.parse(readFileSync(join(scenarioDir, `${base}.expected.json`), "utf8"));
    expect({ results: runScenario(input) }).toEqual(expected);
  });
});

describe("claim-office CLI", () => {
  const tsx = join(here, "..", "node_modules", ".bin", "tsx");
  const cli = join(here, "cli.ts");

  const run = (input: unknown): unknown =>
    JSON.parse(execFileSync(tsx, [cli], { input: JSON.stringify(input), encoding: "utf8" }));

  it("reads a scenario from stdin and writes results to stdout", () => {
    const output = run({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(output).toEqual({ results: [{ premium: 115 }] });
  });

  it("runs all golden scenarios through the executable", () => {
    const scenarioDir = join(here, "..", "scenarios");
    for (const file of readdirSync(scenarioDir).filter((f) => f.endsWith(".input.json"))) {
      const base = file.replace(/\.input\.json$/, "");
      const input = readFileSync(join(scenarioDir, file), "utf8");
      const expected = JSON.parse(readFileSync(join(scenarioDir, `${base}.expected.json`), "utf8"));
      expect(JSON.parse(execFileSync(tsx, [cli], { input, encoding: "utf8" }))).toEqual(expected);
    }
  });
});
