import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario, type ClaimStep, type QuoteStep } from "./claim-office.js";
import type { Damage } from "./claim.js";
import { InvalidInputError } from "./invalid-input-error.js";
import type { Item } from "./item.js";

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };

function quote(...items: Item[]): QuoteStep {
  return { op: "quote", items };
}

function premiumOf(items: Item[], customer = NEW_CUSTOMER) {
  const [result] = processScenario({ customer, steps: [quote(...items)] });
  return "premium" in result ? result.premium : undefined;
}

function claim(policy: number, ...damages: Damage[]): ClaimStep {
  return { op: "claim", policy, incident: { cause: "fire", damages } };
}

function claimOn(items: Item[], ...damages: Damage[]) {
  const steps = [quote(...items), claim(0, ...damages)];
  return processScenario({ customer: NEW_CUSTOMER, steps })[1];
}

function repeat<T>(element: T, count: number): T[] {
  return Array.from({ length: count }, () => element);
}

function runCli(scenario: unknown) {
  const { status, stdout, stderr } = spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

describe("MHPCO claim office", () => {
  // quote
  it("quotes only the processing fee for an empty item list -- 5 G", () => {
    expect(premiumOf([])).toBe(5);
  });
  it("quotes a sword at base premium 100 plus 10 % first insurance plus fee -- 115 G", () => {
    expect(premiumOf([{ type: "sword" }])).toBe(115);
  });
  it("quotes an amulet at base premium 60 -- 71 G", () => {
    expect(premiumOf([{ type: "amulet" }])).toBe(71);
  });
  it("quotes a staff at base premium 80 -- 93 G", () => {
    expect(premiumOf([{ type: "staff" }])).toBe(93);
  });
  it("quotes a potion at base premium 40 -- 49 G", () => {
    expect(premiumOf([{ type: "potion" }])).toBe(49);
  });
  it("sums the base premiums of all items, sword and amulet -- 181 G", () => {
    expect(premiumOf([{ type: "sword" }, { type: "amulet" }])).toBe(181);
  });
  it("quotes two runes at base premium 25 each -- 60 G", () => {
    expect(premiumOf([{ type: "rune" }, { type: "rune" }])).toBe(60);
  });
  it("quotes two moonstones at base premium 25 each -- 60 G", () => {
    expect(premiumOf([{ type: "moonstone" }, { type: "moonstone" }])).toBe(60);
  });
  it("rounds the final premium up, single rune 32.5 -- 33 G", () => {
    expect(premiumOf([{ type: "rune" }])).toBe(33);
  });
  it("charges exactly three runes the block price 60 -- 71 G", () => {
    expect(premiumOf(repeat({ type: "rune" }, 3))).toBe(71);
  });
  it("charges exactly three moonstones the block price 60 -- 71 G", () => {
    expect(premiumOf(repeat({ type: "moonstone" }, 3))).toBe(71);
  });
  it("adds 50 % risk surcharge for a cursed sword -- 165 G", () => {
    expect(premiumOf([{ type: "sword", cursed: true }])).toBe(165);
  });
  it("adds 30 % risk surcharge for a sword of enchantment 5 -- 145 G", () => {
    expect(premiumOf([{ type: "sword", enchantment: 5 }])).toBe(145);
  });
  it("deducts 20 % loyalty discount from 2 years with MHPCO -- 95 G", () => {
    expect(premiumOf([{ type: "sword" }], { yearsWithMHPCO: 2 })).toBe(95);
  });
  it("deducts 15 % follow-up discount from the second quote -- 115 G then 100 G", () => {
    const steps = [quote({ type: "sword" }), quote({ type: "sword" })];
    expect(processScenario({ customer: NEW_CUSTOMER, steps })).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  // claim
  it("reimburses a damage in full minus the deductible, amulet 200 -- payout 100 G", () => {
    expect(claimOn([{ type: "amulet" }], { itemType: "amulet", amount: 200 })).toMatchObject({ payout: 100 });
  });
  it("reports the cap remaining, twice the amulet's 600 minus payout 100 -- 1100 G", () => {
    expect(claimOn([{ type: "amulet" }], { itemType: "amulet", amount: 200 })).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("sums the insurance values of all six item types into the cap -- 6600 minus 100 is 6500 G", () => {
    const types = ["sword", "amulet", "staff", "potion", "rune", "moonstone"];
    const items = types.map((type) => ({ type }));
    expect(claimOn(items, { itemType: "amulet", amount: 200 })).toEqual({ payout: 100, remainingCap: 6500 });
  });
  it("reimburses 50 % for enchantment 8 before the deductible, sword 500 -- payout 150 G", () => {
    const result = claimOn([{ type: "sword", enchantment: 8 }], { itemType: "sword", amount: 500 });
    expect(result).toMatchObject({ payout: 150 });
  });
  it("subtracts the deductible once per damage entry, two swords 500 and 300 -- payout 600 G", () => {
    const damages = [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 300 }];
    expect(claimOn(repeat({ type: "sword" }, 2), ...damages)).toMatchObject({ payout: 600 });
  });
  it("applies each damage to the next insured item of its type in quote order (reading), plain and enchanted sword 500 each -- payout 550 G", () => {
    const damages = repeat({ itemType: "sword", amount: 500 }, 2);
    const items = [{ type: "amulet" }, { type: "sword" }, { type: "sword", enchantment: 8 }];
    expect(claimOn(items, ...damages)).toMatchObject({ payout: 550 });
  });
  it("reimburses nothing, never a negative amount, below the deductible (reading), swords 500 and 50 -- payout 400 G", () => {
    const damages = [{ itemType: "sword", amount: 500 }, { itemType: "sword", amount: 50 }];
    expect(claimOn(repeat({ type: "sword" }, 2), ...damages)).toMatchObject({ payout: 400 });
  });
  it("rounds the final payout down, 150.5 -- 150 G", () => {
    const result = claimOn([{ type: "sword", enchantment: 8 }], { itemType: "sword", amount: 501 });
    expect(result).toEqual({ payout: 150, remainingCap: 1850 });
  });
  it("limits the payout to the cap, potion 1000 -- payout 800 G, remaining 0 G", () => {
    expect(claimOn([{ type: "potion" }], { itemType: "potion", amount: 1000 })).toEqual({ payout: 800, remainingCap: 0 });
  });
  it("lets a later claim draw only on what is left of the cap, potion 500 then 600 -- 400/400 then 400/0 G", () => {
    const steps = [
      quote({ type: "potion" }),
      claim(0, { itemType: "potion", amount: 500 }),
      claim(0, { itemType: "potion", amount: 600 }),
    ];
    expect(processScenario({ customer: NEW_CUSTOMER, steps }).slice(1)).toEqual([
      { payout: 400, remainingCap: 400 },
      { payout: 400, remainingCap: 0 },
    ]);
  });

  // invalid input (reading: the domain throws InvalidInputError, the CLI turns it into an exit status)
  it("rejects a quote with an unknown item type -- InvalidInputError", () => {
    expect(() => premiumOf([{ type: "sword" }, { type: "broomstick" }])).toThrow(InvalidInputError);
  });
  it("rejects a damage to an item type the policy does not cover -- InvalidInputError", () => {
    expect(() => claimOn([{ type: "sword" }], { itemType: "amulet", amount: 200 })).toThrow(InvalidInputError);
  });
  it("rejects a negative damage amount -- InvalidInputError", () => {
    expect(() => claimOn([{ type: "sword" }], { itemType: "sword", amount: -1 })).toThrow(InvalidInputError);
  });
  it("rejects a claim whose policy index names no earlier quote (reading) -- InvalidInputError", () => {
    const steps = [quote({ type: "sword" }), claim(1, { itemType: "sword", amount: 200 })];
    expect(() => processScenario({ customer: NEW_CUSTOMER, steps })).toThrow(InvalidInputError);
  });

  // CLI
  it("CLI answers the schema example -- premium 59, payout 100, remainingCap 1100", () => {
    const { status, stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
        claim(0, { itemType: "amulet", amount: 200 }),
      ],
    });
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it("CLI reports invalid input as a one-line description on stderr (reading), non-zero status, empty stdout", () => {
    const { status, stdout, stderr } = runCli({ customer: NEW_CUSTOMER, steps: [quote({ type: "broomstick" })] });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toMatch(/^[^\n]*unknown item type: broomstick\n$/);
  });

  describe("validation", () => {
    it("keeps individual premiums for four runes -- 115 G", () => {
      expect(premiumOf(repeat({ type: "rune" }, 4))).toBe(115);
    });
    it("never splits six runes into blocks -- 170 G", () => {
      expect(premiumOf(repeat({ type: "rune" }, 6))).toBe(170);
    });
    it("does not treat two runes and a moonstone as alike -- 88 G", () => {
      expect(premiumOf([...repeat({ type: "rune" }, 2), { type: "moonstone" }])).toBe(88);
    });
    it("prices one rune block and one moonstone block independently -- 137 G", () => {
      const items = repeat([{ type: "rune" }, { type: "moonstone" }], 3).flat();
      expect(premiumOf(items)).toBe(137);
    });
    it("gives no block price to three swords -- 335 G", () => {
      expect(premiumOf(repeat({ type: "sword" }, 3))).toBe(335);
    });
    it("adds both risk surcharges to a cursed sword of enchantment 5 -- 195 G", () => {
      expect(premiumOf([{ type: "sword", cursed: true, enchantment: 5 }])).toBe(195);
    });
    it("adds no surcharge below enchantment 5 -- 115 G", () => {
      expect(premiumOf([{ type: "sword", enchantment: 4 }])).toBe(115);
    });
    it("limits a risk surcharge to the affected item, cursed sword and amulet -- 231 G", () => {
      expect(premiumOf([{ type: "sword", cursed: true }, { type: "amulet", cursed: false }])).toBe(231);
    });
    it("bases a component's risk surcharge on its own 25 G even inside a block (reading) -- 84 G", () => {
      expect(premiumOf([...repeat({ type: "rune" }, 2), { type: "rune", cursed: true }])).toBe(84);
    });
    it("grants no loyalty discount at 1 year -- 115 G", () => {
      expect(premiumOf([{ type: "sword" }], { yearsWithMHPCO: 1 })).toBe(115);
    });
    it("combines all modifiers additively without compounding -- 160 G", () => {
      const steps = [quote(), quote({ type: "sword", cursed: true, enchantment: 5 })];
      expect(processScenario({ customer: { yearsWithMHPCO: 2 }, steps })[1]).toEqual({ premium: 160 });
    });
    it("keeps the 15 % follow-up discount for a third quote -- 100 G", () => {
      const steps = repeat(quote({ type: "sword" }), 3);
      expect(processScenario({ customer: NEW_CUSTOMER, steps })[2]).toEqual({ premium: 100 });
    });

    it("caps a sword policy at 2000 G -- remaining 1900 G", () => {
      expect(claimOn([{ type: "sword" }], { itemType: "sword", amount: 200 })).toEqual({ payout: 100, remainingCap: 1900 });
    });
    it("caps a staff policy at 1600 G -- remaining 1500 G", () => {
      expect(claimOn([{ type: "staff" }], { itemType: "staff", amount: 200 })).toEqual({ payout: 100, remainingCap: 1500 });
    });
    it("caps a potion policy at 800 G -- remaining 700 G", () => {
      expect(claimOn([{ type: "potion" }], { itemType: "potion", amount: 200 })).toEqual({ payout: 100, remainingCap: 700 });
    });
    it("caps a rune policy at 500 G -- remaining 400 G", () => {
      expect(claimOn([{ type: "rune" }], { itemType: "rune", amount: 200 })).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("caps a moonstone policy at 500 G -- remaining 400 G", () => {
      const result = claimOn([{ type: "moonstone" }], { itemType: "moonstone", amount: 200 });
      expect(result).toEqual({ payout: 100, remainingCap: 400 });
    });
    it("counts full insurance values for a block of three runes -- remaining 1400 G", () => {
      const result = claimOn(repeat({ type: "rune" }, 3), { itemType: "rune", amount: 200 });
      expect(result).toEqual({ payout: 100, remainingCap: 1400 });
    });
    it("reimburses in full at enchantment 7, sword 500 -- payout 400 G", () => {
      const result = claimOn([{ type: "sword", enchantment: 7 }], { itemType: "sword", amount: 500 });
      expect(result).toMatchObject({ payout: 400 });
    });
    it("reimburses dragon material in full, sword 500 -- payout 400 G", () => {
      const result = claimOn([{ type: "sword", material: "dragon" }], { itemType: "sword", amount: 500 });
      expect(result).toMatchObject({ payout: 400 });
    });
    it("lets the 50 % clause take precedence over dragon material, sword 500 -- payout 150 G", () => {
      const result = claimOn([{ type: "sword", material: "dragon", enchantment: 8 }], { itemType: "sword", amount: 500 });
      expect(result).toMatchObject({ payout: 150 });
    });
    it("rounds the sum, not each reimbursement, 150.5 twice -- payout 301 G", () => {
      const damages = repeat({ itemType: "sword", amount: 501 }, 2);
      expect(claimOn(repeat({ type: "sword", enchantment: 8 }, 2), ...damages)).toMatchObject({ payout: 301 });
    });
    it("pays nothing once the cap is exhausted -- payout 0 G, remaining 0 G", () => {
      const damage = { itemType: "potion", amount: 1000 };
      const steps = [quote({ type: "potion" }), claim(0, damage), claim(0, damage)];
      expect(processScenario({ customer: NEW_CUSTOMER, steps })[2]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it("keeps the caps of two policies separate -- remaining 700 G each", () => {
      const damage = { itemType: "potion", amount: 200 };
      const steps = [quote({ type: "potion" }), claim(0, damage), quote({ type: "potion" }), claim(2, damage)];
      const results = processScenario({ customer: NEW_CUSTOMER, steps });
      expect([results[1], results[3]]).toEqual(repeat({ payout: 100, remainingCap: 700 }, 2));
    });

    it("rejects a damage of unknown item type -- InvalidInputError", () => {
      expect(() => claimOn([{ type: "sword" }], { itemType: "broomstick", amount: 200 })).toThrow(InvalidInputError);
    });
    it("rejects more damages of a type than the policy covers -- InvalidInputError", () => {
      const damages = repeat({ itemType: "sword", amount: 200 }, 2);
      expect(() => claimOn([{ type: "sword" }, { type: "amulet" }], ...damages)).toThrow(InvalidInputError);
    });
    it("CLI writes no results when a later step is invalid -- non-zero status, empty stdout", () => {
      const { status, stdout, stderr } = runCli({
        customer: NEW_CUSTOMER,
        steps: [quote({ type: "sword" }), claim(0, { itemType: "sword", amount: -1 })],
      });
      expect(status).not.toBe(0);
      expect(stdout).toBe("");
      expect(stderr).toContain("negative damage amount");
    });
  });
});
