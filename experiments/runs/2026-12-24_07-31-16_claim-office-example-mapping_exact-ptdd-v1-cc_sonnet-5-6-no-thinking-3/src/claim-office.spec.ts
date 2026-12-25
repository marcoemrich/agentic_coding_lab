import { describe, expect, it } from "vitest";
import { runScenario, type Item } from "./claim-office";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });
const item = (type: string, extra: Omit<Item, "type"> = {}): Item => ({ type, ...extra });
const claim = (policy: number, ...damages: [string, number][]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const claimOn = (items: Item[], ...damages: [string, number][]) =>
  runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [quote(...items), claim(0, ...damages)] }).results[1];
const premiumOf = (items: Item[], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps: [quote(...items)] }).results[0];

describe("quote: price list and fee", () => {
  it("empty item list -> premium 5 (fee only)", () => {
    const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [{ op: "quote" as const, items: [] }] };
    expect(runScenario(scenario).results).toEqual([{ premium: 5 }]);
  });
  it("single sword -> premium 115 (100 + 10 first insurance + 5 fee)", () => {
    expect(premiumOf([item("sword")])).toEqual({ premium: 115 });
  });
  it("single amulet -> premium 71", () => {
    expect(premiumOf([item("amulet")])).toEqual({ premium: 71 });
  });
  it("single staff -> premium 93", () => {
    expect(premiumOf([item("staff")])).toEqual({ premium: 93 });
  });
  it("single potion -> premium 49", () => {
    expect(premiumOf([item("potion")])).toEqual({ premium: 49 });
  });
  it("single rune -> premium 33 (32.5 rounded up)", () => {
    expect(premiumOf([item("rune")])).toEqual({ premium: 33 });
  });
  it("single moonstone -> premium 33", () => {
    expect(premiumOf([item("moonstone")])).toEqual({ premium: 33 });
  });
  it("sword and amulet -> premium 181 (base 160)", () => {
    expect(premiumOf([item("sword"), item("amulet")])).toEqual({ premium: 181 });
  });
});

describe("quote: component blocks", () => {
  it("2 runes -> premium 60 (base 50)", () => {
    expect(premiumOf([item("rune"), item("rune")])).toEqual({ premium: 60 });
  });
  it("3 runes -> premium 71 (block base 60)", () => {
    expect(premiumOf([item("rune"), item("rune"), item("rune")])).toEqual({ premium: 71 });
  });
  it("4 runes -> premium 115 (base 100, no block)", () => {
    expect(premiumOf(Array(4).fill(item("rune")))).toEqual({ premium: 115 });
  });
  it("7 runes -> premium 198 (base 175, 197.5 rounded up)", () => {
    expect(premiumOf(Array(7).fill(item("rune")))).toEqual({ premium: 198 });
  });
  it("2 runes + 1 moonstone -> premium 88 (base 75, types not alike)", () => {
    expect(premiumOf([item("rune"), item("rune"), item("moonstone")])).toEqual({ premium: 88 });
  });
  it("3 runes + 3 moonstones -> premium 137 (two blocks, base 120)", () => {
    const items = [...Array(3).fill(item("rune")), ...Array(3).fill(item("moonstone"))];
    expect(premiumOf(items)).toEqual({ premium: 137 });
  });
});

describe("quote: modifiers", () => {
  it("newcomer with cursed sword -> premium 165", () => {
    expect(premiumOf([item("sword", { material: "steel", enchantment: 3, cursed: true })])).toEqual({ premium: 165 });
  });
  it("cursed sword and plain amulet -> premium 231 (surcharge on sword only)", () => {
    expect(premiumOf([item("sword", { cursed: true }), item("amulet")])).toEqual({ premium: 231 });
  });
  it("sword enchantment 5 -> premium 145", () => {
    expect(premiumOf([item("sword", { enchantment: 5 })])).toEqual({ premium: 145 });
  });
  it("sword enchantment 4 -> premium 115 (no surcharge)", () => {
    expect(premiumOf([item("sword", { enchantment: 4 })])).toEqual({ premium: 115 });
  });
  it("cursed sword enchantment 5 -> premium 195 (both surcharges)", () => {
    expect(premiumOf([item("sword", { cursed: true, enchantment: 5 })])).toEqual({ premium: 195 });
  });
  it("cursed sword enchantment 4 -> premium 165 (curse only)", () => {
    expect(premiumOf([item("sword", { cursed: true, enchantment: 4 })])).toEqual({ premium: 165 });
  });
  it("exactly 2 years -> loyalty applies, sword premium 95", () => {
    expect(premiumOf([item("sword")], 2)).toEqual({ premium: 95 });
  });
  it("1 year -> no loyalty, sword premium 115", () => {
    expect(premiumOf([item("sword")], 1)).toEqual({ premium: 115 });
  });
  it("second quote -> follow-up discount, sword premium 100", () => {
    const steps = [quote(item("sword")), quote(item("sword"))];
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results[1]).toEqual({ premium: 100 });
  });
  it("third quote -> follow-up discount, sword premium 100", () => {
    const steps = [quote(item("sword")), quote(item("sword")), quote(item("sword"))];
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results[2]).toEqual({ premium: 100 });
  });
  it("a claim step is not a contract: quote after one quote and one claim -> premium 100", () => {
    const steps = [quote(item("sword")), claim(0, ["sword", 500]), quote(item("sword"))];
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results[2]).toEqual({ premium: 100 });
  });
  it("long-standing customer's second contract with cursed enchantment-7 sword -> premium 160", () => {
    const sword = item("sword", { material: "steel", enchantment: 7, cursed: true });
    const steps = [quote(item("amulet")), quote(sword)];
    expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps }).results[1]).toEqual({ premium: 160 });
  });
  it("reading: cursed rune in a block is surcharged on its 25 G list base -> premium 84", () => {
    expect(premiumOf([item("rune", { cursed: true }), item("rune"), item("rune")])).toEqual({ premium: 84 });
  });
  it("cursed rune keeps fractions until the end -> premium 45", () => {
    expect(premiumOf([item("rune", { cursed: true })])).toEqual({ premium: 45 });
  });
  it("unknown item type in quote -> throws Error naming the type", () => {
    expect(() => premiumOf([item("broomstick")])).toThrow(/broomstick/);
  });
});

describe("claim: reimbursement", () => {
  it("regular sword damage 500 -> payout 400, remainingCap 1600", () => {
    const sword = item("sword", { material: "steel", enchantment: 3 });
    expect(claimOn([sword], ["sword", 500])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it("rune damage 200 -> payout 100, remainingCap 400", () => {
    expect(claimOn([item("rune")], ["rune", 200])).toEqual({ payout: 100, remainingCap: 400 });
  });
  it("sword 500 and amulet 300 -> payout 600 (deductible per damage)", () => {
    const result = claimOn([item("sword"), item("amulet")], ["sword", 500], ["amulet", 300]);
    expect(result).toMatchObject({ payout: 600 });
  });
  it("dragon sword enchantment 8, damage 1000 -> payout 400", () => {
    const sword = item("sword", { material: "dragon", enchantment: 8 });
    expect(claimOn([sword], ["sword", 1000])).toMatchObject({ payout: 400 });
  });
  it("dragon sword enchantment 9, damage 1000 -> payout 400 (50% rule wins)", () => {
    const sword = item("sword", { material: "dragon", enchantment: 9 });
    expect(claimOn([sword], ["sword", 1000])).toMatchObject({ payout: 400 });
  });
  it("dragon sword enchantment 5, damage 800 -> payout 700", () => {
    const sword = item("sword", { material: "dragon", enchantment: 5 });
    expect(claimOn([sword], ["sword", 800])).toMatchObject({ payout: 700 });
  });
  it("steel sword enchantment 9, damage 1000 -> payout 400", () => {
    const sword = item("sword", { material: "steel", enchantment: 9 });
    expect(claimOn([sword], ["sword", 1000])).toMatchObject({ payout: 400 });
  });
  it("payout 350.5 is rounded down to 350", () => {
    expect(claimOn([item("sword", { enchantment: 8 })], ["sword", 901])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it("reading: damage below the deductible -> payout 0", () => {
    expect(claimOn([item("sword")], ["sword", 50])).toEqual({ payout: 0, remainingCap: 2000 });
  });
});

describe("claim: insurance sum and cap", () => {
  it("amulet policy -> cap 1200", () => {
    expect(claimOn([item("amulet")], ["amulet", 100])).toEqual({ payout: 0, remainingCap: 1200 });
  });
  it("staff policy -> cap 1600", () => {
    expect(claimOn([item("staff")], ["staff", 100])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it("potion policy -> cap 800", () => {
    expect(claimOn([item("potion")], ["potion", 100])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it("moonstone policy -> cap 500", () => {
    expect(claimOn([item("moonstone")], ["moonstone", 100])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it("sword and amulet -> cap 3200", () => {
    expect(claimOn([item("sword"), item("amulet")], ["sword", 100])).toEqual({ payout: 0, remainingCap: 3200 });
  });
  it("cursed sword -> cap 2000 (premium does not raise it)", () => {
    expect(claimOn([item("sword", { cursed: true })], ["sword", 100])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it("sword and 3 runes -> cap 3500 (block does not lower insurance sum)", () => {
    const items = [item("sword"), ...Array(3).fill(item("rune"))];
    expect(claimOn(items, ["sword", 100])).toEqual({ payout: 0, remainingCap: 3500 });
  });
  it("two swords -> cap 4000", () => {
    expect(claimOn([item("sword"), item("sword")], ["sword", 100])).toEqual({ payout: 0, remainingCap: 4000 });
  });
  it("two sword damages on two swords -> each has own deductible", () => {
    const result = claimOn([item("sword"), item("sword")], ["sword", 500], ["sword", 500]);
    expect(result).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it("two successive claims of 1500 on one sword -> 1400/600 then 600/0", () => {
    const steps = [quote(item("sword")), claim(0, ["sword", 1500]), claim(0, ["sword", 1500])];
    const [, first, second] = runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results;
    expect(first).toEqual({ payout: 1400, remainingCap: 600 });
    expect(second).toEqual({ payout: 600, remainingCap: 0 });
  });
  it("reading: same-type damage entries match insured items in listed order", () => {
    const items = [item("sword", { enchantment: 9 }), item("sword")];
    expect(claimOn(items, ["sword", 1000], ["sword", 1000])).toMatchObject({ payout: 1300 });
  });
  it("claim uses the policy of the referenced quote step index", () => {
    const steps = [quote(item("amulet")), quote(item("sword")), claim(1, ["sword", 500])];
    const result = runScenario({ customer: { yearsWithMHPCO: 0 }, steps }).results[2];
    expect(result).toEqual({ payout: 400, remainingCap: 1600 });
  });
});

describe("claim: rejections", () => {
  it("more sword damages than insured swords -> throws Error", () => {
    expect(() => claimOn([item("sword")], ["sword", 500], ["sword", 500])).toThrow(/not covered.*sword/);
  });
  it("damaged item not in the policy -> throws Error", () => {
    expect(() => claimOn([item("sword")], ["amulet", 500])).toThrow(/not covered.*amulet/);
  });
  it("unknown damaged item type -> throws Error", () => {
    expect(() => claimOn([item("sword")], ["broomstick", 500])).toThrow(/broomstick/);
  });
  it("damage amount -200 -> throws Error", () => {
    expect(() => claimOn([item("sword")], ["sword", -200])).toThrow(/-200/);
  });
});
