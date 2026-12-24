import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { Item } from "./items.js";
import type { Damage } from "./policy.js";
import { processScenario } from "./scenario.js";

const NEW_CUSTOMER = { yearsWithMHPCO: 0 };

function quote(...items: Item[]) {
  return { op: "quote" as const, items };
}

function premiumOf(...items: Item[]) {
  return processScenario({ customer: NEW_CUSTOMER, steps: [quote(...items)] });
}

function several(count: number, item: Item): Item[] {
  return Array.from({ length: count }, () => item);
}

function damage(itemType: string, amount: number): Damage {
  return { itemType, amount };
}

function claim(policy: number, ...damages: Damage[]) {
  return { op: "claim" as const, policy, incident: { cause: "fire", damages } };
}

function claimOn(items: Item[], ...damages: Damage[]) {
  return processScenario({ customer: NEW_CUSTOMER, steps: [quote(...items), claim(0, ...damages)] })[1];
}

function runCli(scenario: unknown) {
  return spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], { input: JSON.stringify(scenario), encoding: "utf8" });
}

describe("claim office", () => {
  it("charges only the 5 G processing fee for an empty quote -- 5", () => {
    expect(premiumOf()).toEqual([{ premium: 5 }]);
  });

  it("adds the 10 % first-insurance surcharge to the base premium -- sword 115", () => {
    expect(premiumOf({ type: "sword" })).toEqual([{ premium: 115 }]);
  });

  it("charges the amulet its own base premium of 60 G -- 71", () => {
    expect(premiumOf({ type: "amulet" })).toEqual([{ premium: 71 }]);
  });

  it("charges the staff its own base premium of 80 G -- 93", () => {
    expect(premiumOf({ type: "staff" })).toEqual([{ premium: 93 }]);
  });

  it("charges the potion its own base premium of 40 G -- 49", () => {
    expect(premiumOf({ type: "potion" })).toEqual([{ premium: 49 }]);
  });

  it("rounds a fractional premium up -- rune 32.5 becomes 33", () => {
    expect(premiumOf({ type: "rune" })).toEqual([{ premium: 33 }]);
  });

  it("charges the moonstone its own base premium of 25 G -- 33", () => {
    expect(premiumOf({ type: "moonstone" })).toEqual([{ premium: 33 }]);
  });

  it("sums the base premiums of all items -- sword and amulet 181", () => {
    expect(premiumOf({ type: "sword" }, { type: "amulet" })).toEqual([{ premium: 181 }]);
  });

  it("rejects a quote with an unknown item type -- throws an Error naming the type (chosen reading)", () => {
    expect(() => premiumOf({ type: "sword" }, { type: "shield" })).toThrow(/shield/);
  });

  it("charges exactly three runes the block price of 60 G -- 71", () => {
    expect(premiumOf({ type: "rune" }, { type: "rune" }, { type: "rune" })).toEqual([{ premium: 71 }]);
  });

  it("charges exactly three moonstones the block price of 60 G -- 71", () => {
    expect(premiumOf({ type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" })).toEqual([{ premium: 71 }]);
  });

  it("adds a 50 % risk surcharge for a cursed item -- sword 165", () => {
    expect(premiumOf({ type: "sword", cursed: true })).toEqual([{ premium: 165 }]);
  });

  it("adds a 30 % risk surcharge for enchantment level 5 -- sword 145", () => {
    expect(premiumOf({ type: "sword", enchantment: 5 })).toEqual([{ premium: 145 }]);
  });

  it("grants 20 % loyalty discount from 2 years with MHPCO -- sword 95", () => {
    const scenario = { customer: { yearsWithMHPCO: 2 }, steps: [quote({ type: "sword" })] };
    expect(processScenario(scenario)).toEqual([{ premium: 95 }]);
  });

  it("grants 15 % follow-up discount on a later quote -- second sword 100", () => {
    const scenario = { customer: NEW_CUSTOMER, steps: [quote({ type: "sword" }), quote({ type: "sword" })] };
    expect(processScenario(scenario)).toEqual([{ premium: 115 }, { premium: 100 }]);
  });

  it("reimburses a damage minus the 100 G deductible -- amulet damage 200 pays 100, cap 1100 left", () => {
    expect(claimOn([{ type: "amulet" }], damage("amulet", 200))).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it("sums the reimbursements with one deductible per damage -- 500 and 300 pay 600", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    expect(claimOn(items, damage("sword", 500), damage("amulet", 300))).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it("reimburses 50 % before the deductible at enchantment level 8 -- 500 pays 150", () => {
    const items = [{ type: "sword", enchantment: 8 }];
    expect(claimOn(items, damage("sword", 500))).toEqual({ payout: 150, remainingCap: 1850 });
  });

  it("never reimburses less than nothing for a damage below the deductible (chosen reading) -- 50 and 300 pay 200", () => {
    const items = [{ type: "sword" }, { type: "amulet" }];
    expect(claimOn(items, damage("sword", 50), damage("amulet", 300))).toEqual({ payout: 200, remainingCap: 3000 });
  });

  it("rounds a fractional payout down -- 50.5 pays 50", () => {
    const items = [{ type: "sword", enchantment: 8 }];
    expect(claimOn(items, damage("sword", 301))).toEqual({ payout: 50, remainingCap: 1950 });
  });

  it("limits the payout to the policy cap -- 2500 on a sword pays 2000, cap 0 left", () => {
    expect(claimOn([{ type: "sword" }], damage("sword", 2500))).toEqual({ payout: 2000, remainingCap: 0 });
  });

  it("reduces the cap over successive claims -- 1400 then 600, cap 0 left", () => {
    const steps = [quote({ type: "sword" }), claim(0, damage("sword", 1500)), claim(0, damage("sword", 1500))];
    expect(processScenario({ customer: NEW_CUSTOMER, steps })).toEqual([
      { premium: 115 },
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });

  it("matches the nth damage of a type to the nth insured item of that type (chosen reading) -- 500 and 500 pay 550", () => {
    const items = [{ type: "sword" }, { type: "sword", enchantment: 8 }];
    expect(claimOn(items, damage("sword", 500), damage("sword", 500))).toEqual({ payout: 550, remainingCap: 3450 });
  });

  it("rejects a claim for an item type the policy does not cover -- throws an Error (chosen reading)", () => {
    expect(() => claimOn([{ type: "sword" }], damage("amulet", 200))).toThrow(/amulet/);
  });

  it("rejects a claim with a negative damage amount -- throws an Error (chosen reading)", () => {
    expect(() => claimOn([{ type: "sword" }], damage("sword", -1))).toThrow(/negative/);
  });

  it("rejects a claim on a step that created no policy -- throws an Error (chosen reading)", () => {
    const steps = [quote({ type: "sword" }), claim(1, damage("sword", 200))];
    expect(() => processScenario({ customer: NEW_CUSTOMER, steps })).toThrow(/no policy.*1/);
  });

  it("CLI answers the schema example on stdout -- premium 59, payout 100, remainingCap 1100", () => {
    const { stdout } = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } },
      ],
    });
    expect(stdout.trim()).toBe('{"results":[{"premium":59},{"payout":100,"remainingCap":1100}]}');
  });

  it("CLI reports invalid input as a one-line stderr message, non-zero exit and empty stdout", () => {
    const { status, stdout, stderr } = runCli({ customer: NEW_CUSTOMER, steps: [quote({ type: "shield" })] });
    expect(stdout).toBe("");
    expect(status).toBe(1);
    expect(stderr).toBe("claim-office: unknown item type: shield\n");
  });

  describe("validation", () => {
    it("charges two runes individually -- 60", () => {
      expect(premiumOf({ type: "rune" }, { type: "rune" })).toEqual([{ premium: 60 }]);
    });

    it("charges four runes individually -- 115", () => {
      expect(premiumOf(...several(4, { type: "rune" }))).toEqual([{ premium: 115 }]);
    });

    it("charges six runes individually, never as two blocks -- 170", () => {
      expect(premiumOf(...several(6, { type: "rune" }))).toEqual([{ premium: 170 }]);
    });

    it("never forms a block from two runes and a moonstone -- 87.5 becomes 88", () => {
      expect(premiumOf(...several(2, { type: "rune" }), { type: "moonstone" })).toEqual([{ premium: 88 }]);
    });

    it("prices one rune block and one moonstone block separately -- 137", () => {
      const items = [...several(3, { type: "rune" }), ...several(3, { type: "moonstone" })];
      expect(premiumOf(...items)).toEqual([{ premium: 137 }]);
    });

    it("never forms a block from three alike main items -- swords 335", () => {
      expect(premiumOf(...several(3, { type: "sword" }))).toEqual([{ premium: 335 }]);
    });

    it("adds no surcharge at enchantment level 4 -- sword 115", () => {
      expect(premiumOf({ type: "sword", enchantment: 4 })).toEqual([{ premium: 115 }]);
    });

    it("adds no surcharge for an item explicitly not cursed -- sword 115", () => {
      expect(premiumOf({ type: "sword", cursed: false })).toEqual([{ premium: 115 }]);
    });

    it("adds both item surcharges for a cursed and enchanted item -- sword 195", () => {
      expect(premiumOf({ type: "sword", cursed: true, enchantment: 5 })).toEqual([{ premium: 195 }]);
    });

    it("takes the risk surcharge from the affected item alone -- cursed sword and amulet 231", () => {
      expect(premiumOf({ type: "sword", cursed: true }, { type: "amulet" })).toEqual([{ premium: 231 }]);
    });

    it("takes the surcharge of a cursed rune in a block from its 25 G base premium (chosen reading) -- 83.5 becomes 84", () => {
      expect(premiumOf({ type: "rune", cursed: true }, ...several(2, { type: "rune" }))).toEqual([{ premium: 84 }]);
    });

    it("grants no loyalty discount after 1 year -- sword 115", () => {
      const scenario = { customer: { yearsWithMHPCO: 1 }, steps: [quote({ type: "sword" })] };
      expect(processScenario(scenario)).toEqual([{ premium: 115 }]);
    });

    it("combines all surcharges and discounts without compounding -- sword 160", () => {
      const steps = [quote(), quote({ type: "sword", cursed: true, enchantment: 5 })];
      expect(processScenario({ customer: { yearsWithMHPCO: 2 }, steps })).toEqual([{ premium: 5 }, { premium: 160 }]);
    });

    it("grants the follow-up discount on a third quote -- sword 100", () => {
      const steps = [quote(), quote(), quote({ type: "sword" })];
      expect(processScenario({ customer: NEW_CUSTOMER, steps })[2]).toEqual({ premium: 100 });
    });

    it("subtracts discounts before rounding up -- loyal follow-up rune 23.75 becomes 24", () => {
      const steps = [quote(), quote({ type: "rune" })];
      expect(processScenario({ customer: { yearsWithMHPCO: 2 }, steps })[1]).toEqual({ premium: 24 });
    });

    it("sets the sword cap to twice 1000 G -- 1900 left after paying 100", () => {
      expect(claimOn([{ type: "sword" }], damage("sword", 200))).toEqual({ payout: 100, remainingCap: 1900 });
    });

    it("sets the staff cap to twice 800 G -- 1500 left after paying 100", () => {
      expect(claimOn([{ type: "staff" }], damage("staff", 200))).toEqual({ payout: 100, remainingCap: 1500 });
    });

    it("sets the potion cap to twice 400 G -- 700 left after paying 100", () => {
      expect(claimOn([{ type: "potion" }], damage("potion", 200))).toEqual({ payout: 100, remainingCap: 700 });
    });

    it("sets the rune cap to twice 250 G -- 400 left after paying 100", () => {
      expect(claimOn([{ type: "rune" }], damage("rune", 200))).toEqual({ payout: 100, remainingCap: 400 });
    });

    it("sets the moonstone cap to twice 250 G -- 400 left after paying 100", () => {
      expect(claimOn([{ type: "moonstone" }], damage("moonstone", 200))).toEqual({ payout: 100, remainingCap: 400 });
    });

    it("counts every item fully in the cap regardless of block price and surcharges -- cursed rune block 1400 left", () => {
      const items = several(3, { type: "rune", cursed: true });
      expect(claimOn(items, damage("rune", 200))).toEqual({ payout: 100, remainingCap: 1400 });
    });

    it("reimburses fully at enchantment level 7 -- 500 pays 400", () => {
      expect(claimOn([{ type: "sword", enchantment: 7 }], damage("sword", 500))).toEqual({ payout: 400, remainingCap: 1600 });
    });

    it("reimburses dragon material fully -- 500 pays 400", () => {
      expect(claimOn([{ type: "sword", material: "dragon" }], damage("sword", 500))).toEqual({ payout: 400, remainingCap: 1600 });
    });

    it("lets the 50 % clause win over dragon material -- 500 pays 150", () => {
      const items = [{ type: "sword", material: "dragon", enchantment: 8 }];
      expect(claimOn(items, damage("sword", 500))).toEqual({ payout: 150, remainingCap: 1850 });
    });

    it("rounds only the final payout -- twice 50.5 pays 101", () => {
      const items = several(2, { type: "sword", enchantment: 8 });
      expect(claimOn(items, damage("sword", 301), damage("sword", 301))).toEqual({ payout: 101, remainingCap: 3899 });
    });

    it("keeps the caps of two policies apart -- second sword still pays 2000", () => {
      const steps = [
        quote({ type: "sword" }),
        claim(0, damage("sword", 2500)),
        quote({ type: "sword" }),
        claim(2, damage("sword", 2500)),
      ];
      expect(processScenario({ customer: NEW_CUSTOMER, steps })).toEqual([
        { premium: 115 },
        { payout: 2000, remainingCap: 0 },
        { premium: 100 },
        { payout: 2000, remainingCap: 0 },
      ]);
    });

    it("allows the same item to be damaged again in a later claim -- 100 each time", () => {
      const steps = [quote({ type: "amulet" }), claim(0, damage("amulet", 200)), claim(0, damage("amulet", 200))];
      expect(processScenario({ customer: NEW_CUSTOMER, steps }).slice(1)).toEqual([
        { payout: 100, remainingCap: 1100 },
        { payout: 100, remainingCap: 1000 },
      ]);
    });

    it("rejects a claim with more damages of a type than insured items -- throws an Error (chosen reading)", () => {
      const damages = [damage("sword", 200), damage("sword", 200)];
      expect(() => claimOn([{ type: "sword" }, { type: "amulet" }], ...damages)).toThrow(/sword/);
    });

    it("rejects a claim with an unknown item type -- throws an Error (chosen reading)", () => {
      expect(() => claimOn([{ type: "sword" }], damage("shield", 200))).toThrow(/shield/);
    });

    it("rejects item types named like built-in object properties -- constructor throws an Error", () => {
      expect(() => premiumOf({ type: "constructor" })).toThrow(/unknown item type: constructor/);
    });

    it("CLI writes no results when a later step is invalid -- empty stdout, non-zero exit", () => {
      const steps = [quote({ type: "sword" }), claim(0, damage("sword", 200)), claim(0, damage("sword", -5))];
      const { status, stdout, stderr } = runCli({ customer: NEW_CUSTOMER, steps });
      expect(stdout).toBe("");
      expect(status).toBe(1);
      expect(stderr).toBe("claim-office: negative damage amount: -5\n");
    });

  });
});
