import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office";
import type { Item } from "./catalogue";
import type { Damage } from "./claim";
import type { Step } from "./claim-office";

const NEW_CUSTOMER = 0;

const sword: Item = { type: "sword" };
const amulet: Item = { type: "amulet" };
const staff: Item = { type: "staff" };
const potion: Item = { type: "potion" };
const rune: Item = { type: "rune" };
const moonstone: Item = { type: "moonstone" };

const quote = (...items: Item[]): Step => ({ op: "quote", items });

const damage = (item: Item, amount: number): Damage => ({ itemType: item.type, amount });

const claim = (policy: number, ...damages: Damage[]): Step => ({
  op: "claim",
  policy,
  incident: { cause: "fire", damages },
});

const claimOn = (items: Item[], ...damages: Damage[]) =>
  resultsFor(NEW_CUSTOMER, quote(...items), claim(0, ...damages))[1];

const runCli = (scenario: unknown) =>
  spawnSync("node_modules/.bin/tsx", ["src/cli.ts"], {
    input: JSON.stringify(scenario),
    encoding: "utf8",
  });

const premiumOf = (...items: Item[]) => resultsFor(NEW_CUSTOMER, quote(...items))[0];

const resultsFor = (yearsWithMHPCO: number, ...steps: Step[]) =>
  processScenario({ customer: { yearsWithMHPCO }, steps }).results;

describe("MHPCO claim office", () => {
  it("quotes an empty item list at the processing fee only -- premium 5", () => {
    expect(resultsFor(NEW_CUSTOMER, quote())).toEqual([{ premium: 5 }]);
  });
  it("quotes a sword with the 10 % first insurance surcharge -- 100 + 10 + 5 = 115", () => {
    expect(premiumOf(sword)).toEqual({ premium: 115 });
  });
  it("quotes an amulet from its own base premium -- 60 + 6 + 5 = 71", () => {
    expect(premiumOf(amulet)).toEqual({ premium: 71 });
  });
  it("quotes a staff from its own base premium -- 80 + 8 + 5 = 93", () => {
    expect(premiumOf(staff)).toEqual({ premium: 93 });
  });
  it("quotes a potion from its own base premium -- 40 + 4 + 5 = 49", () => {
    expect(premiumOf(potion)).toEqual({ premium: 49 });
  });
  it("sums the base premiums of all items: sword and amulet -- 160 + 16 + 5 = 181", () => {
    expect(premiumOf(sword, amulet)).toEqual({ premium: 181 });
  });
  it("charges two runes individually -- 50 + 5 + 5 = 60", () => {
    expect(premiumOf(rune, rune)).toEqual({ premium: 60 });
  });
  it("charges two moonstones individually -- 50 + 5 + 5 = 60", () => {
    expect(premiumOf(moonstone, moonstone)).toEqual({ premium: 60 });
  });
  it("rounds a fractional premium up: one rune -- 25 + 2.5 + 5 = 32.5 -> 33", () => {
    expect(premiumOf(rune)).toEqual({ premium: 33 });
  });
  it("prices exactly three runes as a building block -- 60 + 6 + 5 = 71", () => {
    expect(premiumOf(rune, rune, rune)).toEqual({ premium: 71 });
  });
  it("prices exactly three moonstones as a building block -- 60 + 6 + 5 = 71", () => {
    expect(premiumOf(moonstone, moonstone, moonstone)).toEqual({ premium: 71 });
  });
  it("adds 50 % of the base premium for a cursed sword -- 100 + 50 + 10 + 5 = 165", () => {
    expect(premiumOf({ ...sword, cursed: true })).toEqual({ premium: 165 });
  });
  it("adds 30 % of the base premium for a sword with enchantment 5 -- 100 + 30 + 10 + 5 = 145", () => {
    expect(premiumOf({ ...sword, enchantment: 5 })).toEqual({ premium: 145 });
  });
  it("takes 20 % off for a customer with 2 years -- 100 + 10 - 20 + 5 = 95", () => {
    expect(resultsFor(2, quote(sword))).toEqual([{ premium: 95 }]);
  });
  it("takes 15 % off the second quote of a scenario -- 115 then 100 + 10 - 15 + 5 = 100", () => {
    expect(resultsFor(NEW_CUSTOMER, quote(sword), quote(sword))).toEqual([
      { premium: 115 },
      { premium: 100 },
    ]);
  });
  it("rejects a quote with an unknown item type -- reading: processing throws an Error", () => {
    expect(() => premiumOf(sword, { type: "broom" })).toThrow(Error);
  });
  it("pays a sword damage of 500 minus the deductible -- payout 400, remaining cap 2000 - 400 = 1600", () => {
    expect(claimOn([sword], damage(sword, 500))).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("caps an amulet policy at twice 600 -- damage 200: payout 100, remaining cap 1100", () => {
    expect(claimOn([amulet], damage(amulet, 200))).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it("caps a staff policy at twice 800 -- damage 200: payout 100, remaining cap 1500", () => {
    expect(claimOn([staff], damage(staff, 200))).toEqual({ payout: 100, remainingCap: 1500 });
  });
  it("caps a potion policy at twice 400 -- damage 200: payout 100, remaining cap 700", () => {
    expect(claimOn([potion], damage(potion, 200))).toEqual({ payout: 100, remainingCap: 700 });
  });
  it("caps a rune policy at twice 250 -- damage 200: payout 100, remaining cap 400", () => {
    expect(claimOn([rune], damage(rune, 200))).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("sums the insurance values of all items: two swords and an amulet -- damage 200: remaining cap 5200 - 100 = 5100", () => {
    expect(claimOn([sword, sword, amulet], damage(sword, 200))).toEqual({
      payout: 100,
      remainingCap: 5100,
    });
  });
  it("subtracts the deductible once per damage: two swords, 500 and 300 -- payout 400 + 200 = 600", () => {
    expect(claimOn([sword, sword], damage(sword, 500), damage(sword, 300))).toEqual({
      payout: 600,
      remainingCap: 3400,
    });
  });
  it("reimburses nothing for a damage below the deductible -- reading: never negative, 500 and 50 pay 400", () => {
    expect(claimOn([sword, sword], damage(sword, 500), damage(sword, 50))).toEqual({
      payout: 400,
      remainingCap: 3600,
    });
  });
  it("reimburses 50 % for enchantment 8 -- 500: 250 - 100 = 150", () => {
    const enchanted = { ...sword, enchantment: 8 };
    expect(claimOn([enchanted], damage(sword, 500))).toEqual({ payout: 150, remainingCap: 1850 });
  });
  it("rounds a fractional payout down -- enchantment 8, 501: 250.5 - 100 = 150.5 -> 150, remaining cap 1850", () => {
    const enchanted = { ...sword, enchantment: 8 };
    expect(claimOn([enchanted], damage(sword, 501))).toEqual({ payout: 150, remainingCap: 1850 });
  });
  it("assigns damages of one type to the insured items of that type in listed order -- reading: enchantment 9 sword 500 and plain sword 1000 pay 150 + 900 = 1050", () => {
    const enchanted = { ...sword, enchantment: 9 };
    expect(claimOn([enchanted, sword], damage(sword, 500), damage(sword, 1000))).toEqual({
      payout: 1050,
      remainingCap: 2950,
    });
  });
  it("limits a payout to the cap -- sword, 5000: payout 2000, remaining cap 0", () => {
    expect(claimOn([sword], damage(sword, 5000))).toEqual({ payout: 2000, remainingCap: 0 });
  });
  it("reduces the cap over successive claims -- 1500 twice: payouts 1400 and 600", () => {
    const damaged = claim(0, damage(sword, 1500));
    expect(resultsFor(NEW_CUSTOMER, quote(sword), damaged, damaged).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it("rejects a damage whose item type the policy does not cover -- throws", () => {
    expect(() => claimOn([sword], damage(amulet, 200))).toThrow(Error);
  });
  it("rejects a negative damage amount -- throws", () => {
    expect(() => claimOn([sword], damage(sword, -1))).toThrow(Error);
  });
  it("rejects a claim whose policy index is not an earlier quote step -- reading: throws, as there is no policy to claim against", () => {
    const damaged = damage(sword, 200);
    const steps = [quote(sword), claim(0, damaged), quote(sword), claim(1, damaged)];
    expect(() => resultsFor(NEW_CUSTOMER, ...steps)).toThrow(Error);
  });
  it("CLI answers the schema example on stdout -- premium 59, payout 100, remaining cap 1100, exit 0", () => {
    const { status, stdout } = runCli({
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
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });
  it("CLI rejects a scenario with an invalid later step -- non-zero exit, error on stderr, empty stdout", () => {
    const { status, stdout, stderr } = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [quote(sword), quote({ type: "broom" })],
    });
    expect(status).not.toBe(0);
    expect(stdout).toBe("");
    expect(stderr.trim()).toBe("Unknown item type: broom");
  });

  describe("validation", () => {
    it("rejects more damages of a type than the policy covers items of that type -- throws", () => {
      const damaged = damage(sword, 200);
      expect(() => claimOn([sword, amulet], damaged, damaged)).toThrow(Error);
    });
    it("caps a moonstone policy at twice 250 -- damage 200: payout 100, remaining cap 400", () => {
      expect(claimOn([moonstone], damage(moonstone, 200))).toEqual({
        payout: 100,
        remainingCap: 400,
      });
    });
    it("four runes get no block price -- 100 + 10 + 5 = 115", () => {
      expect(premiumOf(rune, rune, rune, rune)).toEqual({ premium: 115 });
    });
    it("six runes are not split into two blocks -- 150 + 15 + 5 = 170", () => {
      expect(premiumOf(rune, rune, rune, rune, rune, rune)).toEqual({ premium: 170 });
    });
    it("two runes and a moonstone are not alike -- 75 + 7.5 + 5 = 87.5 -> 88", () => {
      expect(premiumOf(rune, rune, moonstone)).toEqual({ premium: 88 });
    });
    it("a rune block and a moonstone block are assessed separately -- 120 + 12 + 5 = 137", () => {
      const items = [rune, moonstone, rune, moonstone, rune, moonstone];
      expect(premiumOf(...items)).toEqual({ premium: 137 });
    });
    it("three swords form no block -- 300 + 30 + 5 = 335", () => {
      expect(premiumOf(sword, sword, sword)).toEqual({ premium: 335 });
    });
    it("a cursed rune in a block is surcharged on its own base premium -- reading: 60 + 12.5 + 6 + 5 = 83.5 -> 84", () => {
      expect(premiumOf({ ...rune, cursed: true }, rune, rune)).toEqual({ premium: 84 });
    });
    it("a cursed surcharge leaves other items alone: cursed sword and amulet -- 160 + 50 + 16 + 5 = 231", () => {
      expect(premiumOf({ ...sword, cursed: true }, amulet)).toEqual({ premium: 231 });
    });
    it("enchantment 4 adds no surcharge -- 115", () => {
      expect(premiumOf({ ...sword, enchantment: 4 })).toEqual({ premium: 115 });
    });
    it("a cursed sword with enchantment 5 adds both surcharges -- 100 + 50 + 30 + 10 + 5 = 195", () => {
      expect(premiumOf({ ...sword, cursed: true, enchantment: 5 })).toEqual({ premium: 195 });
    });
    it("an item explicitly not cursed adds no surcharge -- 115", () => {
      expect(premiumOf({ ...sword, cursed: false })).toEqual({ premium: 115 });
    });
    it("1 year with MHPCO earns no loyalty discount -- 115", () => {
      expect(resultsFor(1, quote(sword))).toEqual([{ premium: 115 }]);
    });
    it("all modifiers combine without compounding: second quote, 2 years, cursed sword -- 100 + 50 + 10 - 20 - 15 + 5 = 130", () => {
      const results = resultsFor(2, quote(), quote({ ...sword, cursed: true }));
      expect(results[1]).toEqual({ premium: 130 });
    });
    it("every later quote gets the follow-up discount, also after a claim -- third quote 100", () => {
      const steps = [quote(sword), quote(sword), claim(0, damage(sword, 200)), quote(sword)];
      expect(resultsFor(NEW_CUSTOMER, ...steps)[3]).toEqual({ premium: 100 });
    });
    it("exact premiums are not pushed up by binary fractions: seven swords -- 700 + 70 + 5 = 775", () => {
      expect(premiumOf(...Array<Item>(7).fill(sword))).toEqual({ premium: 775 });
    });
    it("an inherited object property name is an unknown item type -- 'toString' throws", () => {
      expect(() => premiumOf({ type: "toString" })).toThrow(Error);
    });
    it("a rune block keeps its full insurance value -- damage 200: remaining cap 1500 - 100 = 1400", () => {
      expect(claimOn([rune, rune, rune], damage(rune, 200))).toEqual({
        payout: 100,
        remainingCap: 1400,
      });
    });
    it("surcharges do not raise the insurance sum: cursed sword with enchantment 5 -- remaining cap 1900", () => {
      const risky = { ...sword, cursed: true, enchantment: 5 };
      expect(claimOn([risky], damage(sword, 200))).toEqual({ payout: 100, remainingCap: 1900 });
    });
    it("enchantment 7 is fully reimbursed -- 500: payout 400", () => {
      const enchanted = { ...sword, enchantment: 7 };
      expect(claimOn([enchanted], damage(sword, 500))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("dragon material is fully reimbursed -- 500: payout 400", () => {
      const dragon = { ...sword, material: "dragon" };
      expect(claimOn([dragon], damage(sword, 500))).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it("enchantment 8 takes precedence over dragon material -- 500: payout 150", () => {
      const enchantedDragon = { ...sword, material: "dragon", enchantment: 8 };
      expect(claimOn([enchantedDragon], damage(sword, 500))).toEqual({
        payout: 150,
        remainingCap: 1850,
      });
    });
    it("only the final payout is rounded: two enchantment 8 swords, 501 each -- 150.5 + 150.5 = 301", () => {
      const enchanted = { ...sword, enchantment: 8 };
      const damaged = damage(sword, 501);
      expect(claimOn([enchanted, enchanted], damaged, damaged)).toEqual({
        payout: 301,
        remainingCap: 3699,
      });
    });
    it("an exhausted cap pays nothing -- payout 0, remaining cap 0", () => {
      const steps = [quote(sword), claim(0, damage(sword, 5000)), claim(0, damage(sword, 500))];
      expect(resultsFor(NEW_CUSTOMER, ...steps)[2]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it("each policy has its own cap, addressed by step index -- claim on step 2 leaves step 0 untouched", () => {
      const damaged = damage(sword, 500);
      const steps = [quote(sword), claim(0, damaged), quote(sword), claim(2, damaged), claim(0, damaged)];
      const results = resultsFor(NEW_CUSTOMER, ...steps);
      expect(results[3]).toEqual({ payout: 400, remainingCap: 1600 });
      expect(results[4]).toEqual({ payout: 400, remainingCap: 1200 });
    });
    it("rejects a damage of an unknown item type -- throws", () => {
      expect(() => claimOn([sword], { itemType: "broom", amount: 200 })).toThrow(Error);
    });
  });
});
