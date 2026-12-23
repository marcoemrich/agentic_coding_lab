import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runScenario, type ItemInput as Item, type Scenario } from "./claim-office.js";

const quoteFor = (yearsWithMHPCO: number, items: Item[]): number => {
  const [result] = runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: "quote", items }] }).results;
  return (result as { premium: number }).premium;
};

const newcomerQuote = (items: Item[]): number => quoteFor(0, items);

const runs = (scenario: Scenario) => runScenario(scenario).results;

const runCli = (input: unknown) =>
  spawnSync("npx", ["tsx", "src/cli.ts"], { input: JSON.stringify(input), encoding: "utf8" });

type Damage = { itemType: string; amount: number };

const claimAfterQuote = (items: Item[], ...claims: Damage[][]) =>
  runs({
    customer: { yearsWithMHPCO: 0 },
    steps: [
      { op: "quote", items },
      ...claims.map((damages) => ({ op: "claim" as const, policy: 0, incident: { cause: "dragon attack", damages } })),
    ],
  }).slice(1);

describe("MHPCO claim office", () => {
  // quote
  it("quotes an empty item list at 5 G (only the processing fee)", () => {
    expect(newcomerQuote([])).toBe(5);
  });
  it("quotes a plain sword for a newcomer at 115 G (100 base + 10 first insurance + 5 fee)", () => {
    expect(newcomerQuote([{ type: "sword" }])).toBe(115);
  });
  it("quotes a plain amulet for a newcomer at 71 G (60 base + 6 first insurance + 5 fee)", () => {
    expect(newcomerQuote([{ type: "amulet" }])).toBe(71);
  });
  it("quotes 2 runes at 60 G (50 G base premium + 5 first insurance + 5 fee)", () => {
    expect(newcomerQuote([{ type: "rune" }, { type: "rune" }])).toBe(60);
  });
  it("quotes 3 runes as a block at 71 G (60 G block base premium + 6 + 5)", () => {
    expect(newcomerQuote([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(71);
  });
  it("quotes 7 runes at 198 G (175 G base -> 197.5 rounded up)", () => {
    expect(newcomerQuote(Array.from({ length: 7 }, () => ({ type: "rune" })))).toBe(198);
  });
  it("quotes a newcomer's cursed sword at 165 G (100 + 50 curse + 10 first insurance + 5 fee)", () => {
    expect(newcomerQuote([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toBe(165);
  });
  it("adds the high-enchantment surcharge at exactly enchantment 5: sword -> 145 G (100 + 30 + 10 + 5)", () => {
    expect(newcomerQuote([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("grants the loyalty discount at exactly 2 years: plain sword -> 95 G (100 - 20 + 10 + 5)", () => {
    expect(quoteFor(2, [{ type: "sword" }])).toBe(95);
  });
  it("grants the follow-up discount on the second quote: newcomer's plain sword -> 100 G (100 + 10 - 15 + 5)", () => {
    const results = runs({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "sword" }] },
      ],
    });
    expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("rejects a quote with an unknown item type (broomstick) by throwing an Error", () => {
    expect(() => newcomerQuote([{ type: "broomstick" }])).toThrow(Error);
  });
  // claim
  it("pays a regular steel sword (enchantment 3) damage of 500 G at 400 G, remaining cap 1600 G", () => {
    expect(claimAfterQuote([{ type: "sword", material: "steel", enchantment: 3 }], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("applies the deductible once per damaged item: sword 500 G + amulet 300 G -> payout 600 G, remaining cap 2600 G", () => {
    expect(
      claimAfterQuote([{ type: "sword" }, { type: "amulet" }], [
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ]),
    ).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("reimburses steel sword with enchantment 9, damage 1000 G at 400 G (50 % then deductible)", () => {
    expect(claimAfterQuote([{ type: "sword", material: "steel", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
  it("rounds a payout of 350.5 G down to 350 G (enchantment 8 sword, damage 901 G)", () => {
    expect(claimAfterQuote([{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 901 }])).toEqual([
      { payout: 350, remainingCap: 1650 },
    ]);
  });
  it("reduces successive claims to the remaining cap: sword, two claims of 1500 G -> 1400/600 then 600/0", () => {
    expect(
      claimAfterQuote([{ type: "sword" }], [{ itemType: "sword", amount: 1500 }], [{ itemType: "sword", amount: 1500 }]),
    ).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("rejects a claim damaging an item not in the policy (amulet, only sword insured) by throwing an Error", () => {
    expect(() => claimAfterQuote([{ type: "sword" }], [{ itemType: "amulet", amount: 200 }])).toThrow(/not insured.*amulet/);
  });
  it("rejects a claim with more damage entries of a type than insured (two swords damaged, one insured) by throwing an Error", () => {
    expect(() =>
      claimAfterQuote([{ type: "sword" }], [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 300 },
      ]),
    ).toThrow(/not insured.*sword/);
  });
  it("rejects a claim with a damage amount of -200 by throwing an Error", () => {
    expect(() => claimAfterQuote([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(/negative.*-200/i);
  });
  // CLI adapter
  it("CLI: runs the schema example -> {results: [{premium: 59}, {payout: 100, remainingCap: 1100}]}", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    expect(status).toBe(0);
  });

  describe("validation", () => {
    it("CLI: an unknown item type exits non-zero, writes an error to stderr and no results to stdout", () => {
    const { status, stdout, stderr } = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote", items: [{ type: "broomstick" }] }] });
    expect(status).not.toBe(0);
    expect(stderr).toContain("Unknown item type");
    expect(stdout).not.toContain("results");
  });
    it("applies the curse surcharge only to the cursed item: cursed sword + plain amulet -> 231 G (210 + 16 + 5)", () => {
    expect(newcomerQuote([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
  });
    it("quotes 4 runes without a block at 115 G (100 G base premium: block requires exactly 3)", () => {
    expect(newcomerQuote(Array.from({ length: 4 }, () => ({ type: "rune" })))).toBe(115);
  });
    it("quotes a plain staff for a newcomer at 93 G (80 + 8 + 5)", () => {
    expect(newcomerQuote([{ type: "staff" }])).toBe(93);
  });
    it("quotes a plain potion for a newcomer at 49 G (40 + 4 + 5)", () => {
    expect(newcomerQuote([{ type: "potion" }])).toBe(49);
  });
    it("treats different component types separately: 2 runes + 1 moonstone -> 75 G base -> 88 G (87.5 rounded up)", () => {
    expect(newcomerQuote([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(88);
  });
    it("forms separate blocks per type: 3 runes + 3 moonstones -> 120 G base -> 137 G", () => {
    const runes = Array.from({ length: 3 }, () => ({ type: "rune" }));
    const moonstones = Array.from({ length: 3 }, () => ({ type: "moonstone" }));
    expect(newcomerQuote([...runes, ...moonstones])).toBe(137);
  });
    it("applies both surcharges to a cursed sword with exactly enchantment 5 -> 195 G (100 + 50 + 30 + 10 + 5)", () => {
    expect(newcomerQuote([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
  });
    it("adds no high-enchantment surcharge at enchantment 4: plain sword -> 115 G, cursed -> 165 G", () => {
    expect(newcomerQuote([{ type: "sword", enchantment: 4 }])).toBe(115);
    expect(newcomerQuote([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
  });
    it("grants no loyalty discount at 1 year: plain sword -> 115 G", () => {
    expect(quoteFor(1, [{ type: "sword" }])).toBe(115);
  });
    it("quotes a long-standing customer's second contract (3 years, cursed sword enchantment 7) at 160 G", () => {
    const results = runs({
      customer: { yearsWithMHPCO: 3 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
      ],
    });
    expect(results).toEqual([{ premium: 95 }, { premium: 160 }]);
  });
    it("rounds a premium of 197.5 G up to 198 G (2 years, cursed sword enchantment 5 + 1 rune)", () => {
    expect(quoteFor(2, [{ type: "sword", enchantment: 5, cursed: true }, { type: "rune" }])).toBe(198);
  });
    it("pays a rune damage of 200 G at 100 G, remaining cap 400 G", () => {
    expect(claimAfterQuote([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 400 }]);
  });
    it("dragon sword enchantment 9, damage 1000 G -> payout 400 G (50 % rule wins)", () => {
    expect(claimAfterQuote([{ type: "sword", material: "dragon", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
    it("dragon sword enchantment 5, damage 800 G -> payout 700 G (full reimbursement then deductible)", () => {
    expect(claimAfterQuote([{ type: "sword", material: "dragon", enchantment: 5 }], [{ itemType: "sword", amount: 800 }])).toEqual([
      { payout: 700, remainingCap: 1300 },
    ]);
  });
    it("dragon sword exactly enchantment 8, damage 1000 G -> payout 400 G", () => {
    expect(claimAfterQuote([{ type: "sword", material: "dragon", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
    it("two insured swords both damaged 500 G -> each own deductible, payout 800 G, remaining cap 3200 G (cap 4000)", () => {
    expect(
      claimAfterQuote([{ type: "sword" }, { type: "sword" }], [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 500 },
      ]),
    ).toEqual([{ payout: 800, remainingCap: 3200 }]);
  });
    it("cursed sword keeps cap 2000 G: damage 500 G -> payout 400 G, remaining cap 1600 G", () => {
    expect(claimAfterQuote([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 500 }])).toEqual([
      { payout: 400, remainingCap: 1600 },
    ]);
  });
    it("sword + 3 runes insurance sum 1750 G: rune damage 200 G -> payout 100 G, remaining cap 3400 G", () => {
    expect(
      claimAfterQuote([{ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], [{ itemType: "rune", amount: 200 }]),
    ).toEqual([{ payout: 100, remainingCap: 3400 }]);
  });
    it("rejects a claim damaging an item with an unknown type by throwing an Error", () => {
    expect(() => claimAfterQuote([{ type: "sword" }], [{ itemType: "broomstick", amount: 200 }])).toThrow(/not insured.*broomstick/);
  });
    it("CLI: a negative damage amount exits non-zero and writes an error to stderr", () => {
    const { status, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] } },
      ],
    });
    expect(status).not.toBe(0);
    expect(stderr).toContain("negative");
  });
  });
});
