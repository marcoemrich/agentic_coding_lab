import { describe, expect, it } from "vitest";
import { quotePremium, policyBasePremium, itemSurcharge } from "./premium.js";
import { initialCap, insuranceSum, reimbursementRate, settleClaim } from "./claims.js";
import { runScenario } from "./office.js";
import { Item, Scenario } from "./types.js";

const newcomer = { yearsWithMHPCO: 0 };
const veteran = { yearsWithMHPCO: 5 };

const sword = (overrides: Partial<Item> = {}): Item => ({
  type: "sword",
  material: "steel",
  enchantment: 3,
  cursed: false,
  ...overrides,
});

const run = (scenario: Scenario) => runScenario(scenario).results;

describe("price list and building blocks", () => {
  it("charges 25 G per component", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }])).toBe(50);
  });

  it("offers a block of exactly three alike components at 60 G", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toBe(60);
  });

  it("does not extend the block discount to four components", () => {
    const four = Array.from({ length: 4 }, () => ({ type: "rune" }));
    expect(policyBasePremium(four)).toBe(100);
  });

  it("treats different component types as unlike", () => {
    expect(policyBasePremium([{ type: "rune" }, { type: "rune" }, { type: "moonstone" }])).toBe(75);
  });

  it("applies one block per like group", () => {
    const items = [
      { type: "rune" },
      { type: "rune" },
      { type: "rune" },
      { type: "moonstone" },
      { type: "moonstone" },
      { type: "moonstone" },
    ];
    expect(policyBasePremium(items)).toBe(120);
  });

  it("sums main item base premiums", () => {
    expect(policyBasePremium([sword(), { type: "amulet" }, { type: "staff" }, { type: "potion" }])).toBe(280);
  });
});

describe("premium modifiers", () => {
  it("adds a 50 % surcharge for a cursed item only", () => {
    expect(itemSurcharge(sword({ cursed: true }))).toBe(50);
    expect(itemSurcharge(sword())).toBe(0);
  });

  it("adds a 30 % surcharge from enchantment level 5", () => {
    expect(itemSurcharge(sword({ enchantment: 5 }))).toBe(30);
    expect(itemSurcharge(sword({ enchantment: 4 }))).toBe(0);
  });

  it("stacks curse and high-enchantment surcharges", () => {
    expect(itemSurcharge(sword({ enchantment: 7, cursed: true }))).toBe(80);
  });

  it("charges 165 G for a newcomer's cursed sword", () => {
    expect(quotePremium([sword({ cursed: true })], newcomer, false)).toBe(165);
  });

  it("charges 115 G for a plain sword with the first insurance surcharge", () => {
    expect(quotePremium([sword()], newcomer, false)).toBe(115);
  });

  it("applies loyalty from exactly two years", () => {
    expect(quotePremium([sword()], { yearsWithMHPCO: 2 }, false)).toBe(95);
  });

  it("applies the follow-up discount to later contracts", () => {
    expect(quotePremium([sword()], newcomer, true)).toBe(100);
  });

  it("stacks loyalty and follow-up discounts", () => {
    const premium = quotePremium([sword({ enchantment: 7, cursed: true })], veteran, true);
    expect(premium).toBe(160);
  });

  it("charges only the processing fee for an empty list", () => {
    expect(quotePremium([], newcomer, false)).toBe(5);
  });

  it("rounds the premium up in the MHPCO's favour", () => {
    // 3 runes: 60 base + 6 assessment = 66 -> 71 with fee; a 12.5 % case below
    // exercises the fractional path: potion 40 + 4 = 44 -> 49.
    expect(quotePremium([{ type: "potion" }], newcomer, false)).toBe(49);
    expect(Number.isInteger(quotePremium([{ type: "rune" }], newcomer, false))).toBe(true);
  });
});

describe("claims", () => {
  it("sums insurance values and caps at twice the sum", () => {
    expect(insuranceSum([sword(), { type: "amulet" }])).toBe(1600);
    expect(initialCap([sword(), { type: "amulet" }])).toBe(3200);
  });

  it("keeps the block discount out of the insurance sum", () => {
    const items = [sword(), { type: "rune" }, { type: "rune" }, { type: "rune" }];
    expect(insuranceSum(items)).toBe(1750);
  });

  it("reduces reimbursement to 50 % from enchantment level 8", () => {
    expect(reimbursementRate(sword({ enchantment: 8 }))).toBe(0.5);
    expect(reimbursementRate(sword({ enchantment: 7 }))).toBe(1);
  });

  it("gives the high-enchantment clause precedence over dragon material", () => {
    const dragon = sword({ material: "dragon", enchantment: 9 });
    expect(reimbursementRate(dragon)).toBe(0.5);
  });

  it("applies the deductible once per damaged item", () => {
    const outcome = settleClaim(
      [
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ],
      [sword(), { type: "amulet" }],
      3200,
    );
    expect(outcome).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it("reimburses dragon material in full", () => {
    const outcome = settleClaim(
      [{ itemType: "sword", amount: 800 }],
      [sword({ material: "dragon" })],
      2000,
    );
    expect(outcome).toEqual({ payout: 700, remainingCap: 1300 });
  });

  it("halves high-enchantment damage before the deductible", () => {
    const outcome = settleClaim(
      [{ itemType: "sword", amount: 1000 }],
      [sword({ enchantment: 9 })],
      2000,
    );
    expect(outcome).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it("never pays out more than the remaining cap", () => {
    const first = settleClaim([{ itemType: "sword", amount: 1500 }], [sword()], 2000);
    expect(first).toEqual({ payout: 1400, remainingCap: 600 });
    const second = settleClaim([{ itemType: "sword", amount: 1500 }], [sword()], first.remainingCap);
    expect(second).toEqual({ payout: 600, remainingCap: 0 });
  });

  it("pairs repeated damages with distinct insured items", () => {
    const outcome = settleClaim(
      [
        { itemType: "sword", amount: 1500 },
        { itemType: "sword", amount: 800 },
      ],
      [sword(), sword()],
      4000,
    );
    expect(outcome).toEqual({ payout: 2100, remainingCap: 1900 });
  });

  it("rejects a damage entry for an uninsured item", () => {
    expect(() => settleClaim([{ itemType: "amulet", amount: 200 }], [sword()], 2000)).toThrow();
  });

  it("rejects more damages of a type than the policy covers", () => {
    const damages = [
      { itemType: "sword", amount: 100 },
      { itemType: "sword", amount: 100 },
    ];
    expect(() => settleClaim(damages, [sword()], 2000)).toThrow();
  });

  it("rejects a negative damage amount", () => {
    expect(() => settleClaim([{ itemType: "sword", amount: -200 }], [sword()], 2000)).toThrow();
  });

  it("never pays a negative amount", () => {
    expect(settleClaim([{ itemType: "sword", amount: 50 }], [sword()], 2000).payout).toBe(0);
  });
});

describe("scenario processing", () => {
  it("tracks a policy's cap across several claims", () => {
    const results = run({
      customer: { yearsWithMHPCO: 4 },
      steps: [
        { op: "quote", items: [sword(), { type: "potion" }] },
        { op: "claim", policy: 0, incident: { cause: "fall", damages: [{ itemType: "sword", amount: 800 }] } },
        { op: "claim", policy: 0, incident: { cause: "spill", damages: [{ itemType: "potion", amount: 300 }] } },
        { op: "claim", policy: 0, incident: { cause: "fall", damages: [{ itemType: "sword", amount: 1500 }] } },
        { op: "claim", policy: 0, incident: { cause: "fall", damages: [{ itemType: "sword", amount: 1000 }] } },
      ],
    });
    expect(results).toEqual([
      { premium: 131 },
      { payout: 700, remainingCap: 2100 },
      { payout: 200, remainingCap: 1900 },
      { payout: 1400, remainingCap: 500 },
      { payout: 500, remainingCap: 0 },
    ]);
  });

  it("keeps separate caps per policy and applies the follow-up discount", () => {
    const results = run({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [sword({ enchantment: 5, cursed: true }), { type: "amulet" }, { type: "potion" }],
        },
        { op: "quote", items: [{ type: "staff", material: "dragon", enchantment: 7 }] },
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

  it("rejects a claim against a step that is not a quote", () => {
    expect(() =>
      run({
        customer: newcomer,
        steps: [
          { op: "quote", items: [sword()] },
          { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 100 }] } },
          { op: "claim", policy: 1, incident: { cause: "fire", damages: [{ itemType: "sword", amount: 100 }] } },
        ],
      }),
    ).toThrow();
  });
});
