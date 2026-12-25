import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  processScenario,
  type ClaimStep,
  type QuoteResult,
  type QuoteStep,
} from "./claim-office.js";
import type { Damage } from "./claim.js";
import type { Item } from "./item.js";
import type { ClaimResult } from "./policy.js";

const NEWCOMER = { yearsWithMHPCO: 0 };

function itemsOf(type: string, count: number): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function premiumFor(items: Item[], customer = NEWCOMER) {
  const [quote] = processScenario({ customer, steps: [quoteOf(items)] }) as QuoteResult[];
  return quote.premium;
}

function quoteOf(items: Item[]): QuoteStep {
  return { op: "quote", items };
}

function claimOf(damages: Damage[], policy = 0): ClaimStep {
  return { op: "claim", policy, incident: { cause: "dragon attack", damages } };
}

function claimFor(items: Item[], damages: Damage[]) {
  const steps = [quoteOf(items), claimOf(damages)];
  return processScenario({ customer: NEWCOMER, steps })[1] as ClaimResult;
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function expectCliRejection(steps: unknown[], error: string) {
  const run = runCli({ customer: NEWCOMER, steps });
  expect(run.status).not.toBe(0);
  expect(run.stdout).toBe("");
  expect(run.stderr).toBe(`claim-office: ${error}\n`);
}

describe("Claim Office", () => {
  it("Q1 quotes only the processing fee for an empty item list -- premium 5", () => {
    expect(premiumFor([])).toBe(5);
  });
  it("Q2 quotes a plain sword (base 100, +10% first insurance, +5 fee) -- premium 115", () => {
    expect(premiumFor([{ type: "sword" }])).toBe(115);
  });
  it("Q3 quotes a plain amulet (base 60) -- premium 71", () => {
    expect(premiumFor([{ type: "amulet" }])).toBe(71);
  });
  it("Q4 quotes a plain staff (base 80) -- premium 93", () => {
    expect(premiumFor([{ type: "staff" }])).toBe(93);
  });
  it("Q5 quotes a plain potion (base 40) -- premium 49", () => {
    expect(premiumFor([{ type: "potion" }])).toBe(49);
  });
  it("Q6 sums the base premiums of a sword and an amulet (base 160) -- premium 181", () => {
    expect(premiumFor([{ type: "sword" }, { type: "amulet" }])).toBe(181);
  });
  it("Q7 quotes 2 runes (base 50) -- premium 60", () => {
    expect(premiumFor(itemsOf("rune", 2))).toBe(60);
  });
  it("Q8 quotes 2 moonstones (base 50) -- premium 60", () => {
    expect(premiumFor(itemsOf("moonstone", 2))).toBe(60);
  });
  it("Q9 offers a building block of 3 runes (base 60) -- premium 71", () => {
    expect(premiumFor(itemsOf("rune", 3))).toBe(71);
  });
  it("Q10 offers separate blocks for 3 runes and 3 moonstones (base 120) -- premium 137", () => {
    expect(premiumFor([...itemsOf("rune", 3), ...itemsOf("moonstone", 3)])).toBe(137);
  });
  it("Q11 rounds the premium up: 7 runes (base 175) yield 197.5 -- premium 198", () => {
    expect(premiumFor(itemsOf("rune", 7))).toBe(198);
  });
  it("Q12 adds a 50% surcharge for a cursed sword, newcomer (integration example) -- premium 165", () => {
    expect(
      premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }]),
    ).toBe(165);
  });
  it("Q13 adds a 30% surcharge for a sword with exactly enchantment 5 -- premium 145", () => {
    expect(premiumFor([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("Q14 grants the 20% loyalty discount at exactly 2 years -- premium 95 for a sword", () => {
    expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 2 })).toBe(95);
  });
  it("Q15 grants the 15% follow-up discount on the second quote -- premium 100 for a sword", () => {
    const quote = quoteOf([{ type: "sword" }]);

    const results = processScenario({ customer: NEWCOMER, steps: [quote, quote] });

    expect(results[1]).toEqual({ premium: 100 });
  });
  it("C1 pays a regular sword damage of 500 minus the 100 deductible -- payout 400", () => {
    const claim = claimFor(
      [{ type: "sword", material: "steel", enchantment: 3 }],
      [{ itemType: "sword", amount: 500 }],
    );

    expect(claim.payout).toBe(400);
  });
  it("C2 reimburses 50% for a steel sword, enchantment 9, damage 1000 -- payout 400", () => {
    const claim = claimFor(
      [{ type: "sword", material: "steel", enchantment: 9 }],
      [{ itemType: "sword", amount: 1000 }],
    );

    expect(claim.payout).toBe(400);
  });
  it("C3 applies the deductible per damaged item: sword 500 and amulet 300 -- payout 600", () => {
    const claim = claimFor(
      [{ type: "sword" }, { type: "amulet" }],
      [
        { itemType: "sword", amount: 500 },
        { itemType: "amulet", amount: 300 },
      ],
    );

    expect(claim.payout).toBe(600);
  });
  it("C3b applies the clause of the damaged item only: enchantment 9 sword insured, plain amulet damaged 300 -- payout 200", () => {
    const claim = claimFor(
      [{ type: "sword", enchantment: 9 }, { type: "amulet" }],
      [{ itemType: "amulet", amount: 300 }],
    );

    expect(claim.payout).toBe(200);
  });
  it("C4 rounds the payout down: enchantment 9 sword, damage 901 yields 350.5 -- payout 350", () => {
    const claim = claimFor(
      [{ type: "sword", enchantment: 9 }],
      [{ itemType: "sword", amount: 901 }],
    );

    expect(claim.payout).toBe(350);
  });
  it("C5 pays nothing for damage below the deductible (reading: a payout is never negative) -- payout 0", () => {
    const claim = claimFor([{ type: "sword" }], [{ itemType: "sword", amount: 60 }]);

    expect(claim.payout).toBe(0);
  });
  it("C6 reports the remaining cap of twice the sword's insurance value -- remainingCap 1600 after 400", () => {
    const claim = claimFor([{ type: "sword" }], [{ itemType: "sword", amount: 500 }]);

    expect(claim.remainingCap).toBe(1600);
  });
  it("C7 caps an amulet policy at 1200 -- remainingCap 1100 after 100", () => {
    const claim = claimFor([{ type: "amulet" }], [{ itemType: "amulet", amount: 200 }]);

    expect(claim.remainingCap).toBe(1100);
  });
  it("C8 caps a staff policy at 1600 -- remainingCap 1500 after 100", () => {
    const claim = claimFor([{ type: "staff" }], [{ itemType: "staff", amount: 200 }]);

    expect(claim.remainingCap).toBe(1500);
  });
  it("C9 caps a potion policy at 800 -- remainingCap 700 after 100", () => {
    const claim = claimFor([{ type: "potion" }], [{ itemType: "potion", amount: 200 }]);

    expect(claim.remainingCap).toBe(700);
  });
  it("C10 caps a rune policy at 500, damage 200 -- payout 100, remainingCap 400", () => {
    const claim = claimFor([{ type: "rune" }], [{ itemType: "rune", amount: 200 }]);

    expect(claim).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("C11 caps a moonstone policy at 500, damage 200 -- payout 100, remainingCap 400", () => {
    const claim = claimFor([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }]);

    expect(claim).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("C12 sums insurance values of sword and amulet (1600, cap 3200) -- remainingCap 3100 after 100", () => {
    const claim = claimFor(
      [{ type: "sword" }, { type: "amulet" }],
      [{ itemType: "sword", amount: 200 }],
    );

    expect(claim.remainingCap).toBe(3100);
  });
  it("C13 exhausts the cap over two claims of 1500 -- payouts 1400 and 600, remainingCap 600 and 0", () => {
    const claim = claimOf([{ itemType: "sword", amount: 1500 }]);

    const results = processScenario({
      customer: NEWCOMER,
      steps: [quoteOf([{ type: "sword" }]), claim, claim],
    });

    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("C14 matches the n-th damage of a type to the n-th insured item of that type (reading): enchantment 3 then 9, damages 1000 then 600 -- payout 1100", () => {
    const claim = claimFor(
      [
        { type: "sword", enchantment: 3 },
        { type: "sword", enchantment: 9 },
      ],
      [
        { itemType: "sword", amount: 1000 },
        { itemType: "sword", amount: 600 },
      ],
    );

    expect(claim.payout).toBe(1100);
  });
  it("E1 CLI reads the schema example from stdin and writes results to stdout -- premium 59, payout 100, remainingCap 1100", () => {
    const run = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    });

    expect(run).toEqual({
      status: 0,
      stdout: '{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}\n',
      stderr: "",
    });
  });
  it("E2 CLI rejects a quote with an unknown item type -- non-zero exit, error naming it on stderr, empty stdout", () => {
    expectCliRejection([quoteOf([{ type: "broomstick" }])], "unknown item type: broomstick");
  });
  it("E2b CLI rejects a quote with an item type named like an object builtin (constructor) -- non-zero exit, empty stdout", () => {
    expectCliRejection([quoteOf([{ type: "constructor" }])], "unknown item type: constructor");
  });
  it("E3 CLI rejects a damage whose item is not part of the policy -- non-zero exit, error naming it on stderr, empty stdout", () => {
    expectCliRejection(
      [quoteOf([{ type: "sword" }]), claimOf([{ itemType: "amulet", amount: 200 }])],
      "damaged item not covered by the policy: amulet",
    );
  });
  it("E4 CLI rejects a damage amount of -200 -- non-zero exit, error naming it on stderr, empty stdout", () => {
    expectCliRejection(
      [quoteOf([{ type: "sword" }]), claimOf([{ itemType: "sword", amount: -200 }])],
      "negative damage amount: -200",
    );
  });
  it("E5 CLI rejects a claim whose policy is not an earlier quote step (reading) -- non-zero exit, error naming it on stderr, empty stdout", () => {
    expectCliRejection(
      [quoteOf([{ type: "sword" }]), claimOf([{ itemType: "sword", amount: 200 }], 1)],
      "no policy was created by step 1",
    );
  });

  describe("validation", () => {
    it("V1 gives no block for 4 runes (base 100) -- premium 115", () => {
      expect(premiumFor(itemsOf("rune", 4))).toBe(115);
    });
    it("V2 gives no block for 6 runes, a block requires exactly 3 (base 150) -- premium 170", () => {
      expect(premiumFor(itemsOf("rune", 6))).toBe(170);
    });
    it("V3 gives no block for 2 runes and 1 moonstone (base 75, 87.5) -- premium 88", () => {
      expect(premiumFor([...itemsOf("rune", 2), { type: "moonstone" }])).toBe(88);
    });
    it("V4 applies the cursed surcharge only to the cursed sword next to a plain amulet (210 before policy modifiers) -- premium 231", () => {
      expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231);
    });
    it("V5 adds no surcharge for enchantment 4 -- premium 115", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4 }])).toBe(115);
    });
    it("V6 adds only the cursed surcharge for a cursed sword with enchantment 4 -- premium 165", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toBe(165);
    });
    it("V7 adds both surcharges for a cursed sword with enchantment 5 -- premium 195", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toBe(195);
    });
    it("V8 grants no loyalty discount at 1 year -- premium 115", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 1 })).toBe(115);
    });
    it("V9 long-standing customer's second contract, cursed sword enchantment 7 (integration example) -- premium 160", () => {
      const cursedSword = { type: "sword", material: "steel", enchantment: 7, cursed: true };

      const results = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [quoteOf([{ type: "amulet" }]), quoteOf([cursedSword])],
      });

      expect(results[1]).toEqual({ premium: 160 });
    });
    it("V10 applies policy modifiers to the base premium only: loyal customer, cursed sword and amulet -- premium 199", () => {
      const items = [{ type: "sword", cursed: true }, { type: "amulet" }];

      expect(premiumFor(items, { yearsWithMHPCO: 2 })).toBe(199);
    });
    it("V11 follow-up discount also applies when a claim lies between two quotes -- premium 100", () => {
      const quote = quoteOf([{ type: "sword" }]);
      const claim = claimOf([{ itemType: "sword", amount: 200 }]);

      const results = processScenario({ customer: NEWCOMER, steps: [quote, claim, quote] });

      expect(results[2]).toEqual({ premium: 100 });
    });
    it("V12 pays 50% for a dragon-material sword with exactly enchantment 8, damage 1000 -- payout 400", () => {
      const claim = claimFor(
        [{ type: "sword", material: "dragon", enchantment: 8 }],
        [{ itemType: "sword", amount: 1000 }],
      );

      expect(claim.payout).toBe(400);
    });
    it("V13 pays 50% for a dragon-material sword with enchantment 9, damage 1000 -- payout 400", () => {
      const claim = claimFor(
        [{ type: "sword", material: "dragon", enchantment: 9 }],
        [{ itemType: "sword", amount: 1000 }],
      );

      expect(claim.payout).toBe(400);
    });
    it("V14 reimburses a dragon-material sword with enchantment 5 fully, damage 800 -- payout 700", () => {
      const claim = claimFor(
        [{ type: "sword", material: "dragon", enchantment: 5 }],
        [{ itemType: "sword", amount: 800 }],
      );

      expect(claim.payout).toBe(700);
    });
    it("V15 reimburses a steel sword with enchantment 7 fully, damage 500 -- payout 400", () => {
      const claim = claimFor(
        [{ type: "sword", material: "steel", enchantment: 7 }],
        [{ itemType: "sword", amount: 500 }],
      );

      expect(claim.payout).toBe(400);
    });
    it("V16 treats two sword damages as separate damages with own deductibles; two swords cap 4000 -- payout 600, remainingCap 3400", () => {
      const claim = claimFor(itemsOf("sword", 2), [
        { itemType: "sword", amount: 500 },
        { itemType: "sword", amount: 300 },
      ]);

      expect(claim).toEqual({ payout: 600, remainingCap: 3400 });
    });
    it("V17 bases the cap of a cursed sword on the unmodified insurance value -- remainingCap 1600 after 400", () => {
      const claim = claimFor(
        [{ type: "sword", cursed: true }],
        [{ itemType: "sword", amount: 500 }],
      );

      expect(claim.remainingCap).toBe(1600);
    });
    it("V18 ignores the block discount in the insurance sum of a sword and 3 runes (1750, cap 3500) -- remainingCap 3400 after 100", () => {
      const claim = claimFor(
        [{ type: "sword" }, ...itemsOf("rune", 3)],
        [{ itemType: "sword", amount: 200 }],
      );

      expect(claim.remainingCap).toBe(3400);
    });
    it("V19 keeps a separate cap per policy -- second policy unaffected by claims on the first", () => {
      const quote = quoteOf([{ type: "sword" }]);
      const damages = [{ itemType: "sword", amount: 1500 }];

      const results = processScenario({
        customer: NEWCOMER,
        steps: [quote, quote, claimOf(damages, 0), claimOf(damages, 1)],
      });

      expect(results[3]).toEqual({ payout: 1400, remainingCap: 600 });
    });
    it("V20 rounds only the final payout: two damages of 901 at 50% yield 701 -- payout 701", () => {
      const claim = claimFor(
        [
          { type: "sword", enchantment: 9 },
          { type: "sword", enchantment: 9 },
        ],
        [
          { itemType: "sword", amount: 901 },
          { itemType: "sword", amount: 901 },
        ],
      );

      expect(claim.payout).toBe(701);
    });
    it("V21 CLI rejects more damages of a type than the policy covers -- non-zero exit, empty stdout", () => {
      const damage = { itemType: "sword", amount: 500 };

      expectCliRejection(
        [quoteOf([{ type: "sword" }]), claimOf([damage, damage])],
        "damaged item not covered by the policy: sword",
      );
    });
    it("V22 CLI rejects a damaged item of unknown type -- non-zero exit, empty stdout", () => {
      expectCliRejection(
        [quoteOf([{ type: "sword" }]), claimOf([{ itemType: "broomstick", amount: 200 }])],
        "damaged item not covered by the policy: broomstick",
      );
    });
    it("V23 CLI writes no results when a later step fails after a valid one -- non-zero exit, empty stdout", () => {
      expectCliRejection(
        [quoteOf([{ type: "sword" }]), quoteOf([{ type: "broomstick" }])],
        "unknown item type: broomstick",
      );
    });
    it("V25 gives no block for 3 swords, only components form blocks (base 300) -- premium 335", () => {
      expect(premiumFor(itemsOf("sword", 3))).toBe(335);
    });
    it("V26 does not offset a damage below the deductible against another damage: sword 500, amulet 60 -- payout 400", () => {
      const claim = claimFor(
        [{ type: "sword" }, { type: "amulet" }],
        [
          { itemType: "sword", amount: 500 },
          { itemType: "amulet", amount: 60 },
        ],
      );

      expect(claim.payout).toBe(400);
    });
  });
});
