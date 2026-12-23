import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { runScenario, type Damage, type Item, type Scenario } from "./claim-office.js";

const quote = (...items: Item[]) => ({ op: "quote" as const, items });
const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });
const claim = (policy: number, ...damages: Damage[]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "fire", damages },
});
const item = (type: string): Item => ({ type });
const scenario = (yearsWithMHPCO: number, ...steps: Scenario["steps"]) => ({ customer: { yearsWithMHPCO }, steps });

const executable = fileURLToPath(new URL("../claim-office", import.meta.url));
const cli = (input: Scenario) => spawnSync(executable, { input: JSON.stringify(input), encoding: "utf8" });

const copies = (type: string, count: number) => Array.from({ length: count }, () => item(type));
const expectCliRejection = (input: Scenario) => {
  const result = cli(input);
  expect(result.status).not.toBeNull();
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe("");
  expect(result.stdout).toBe("");
};

describe("MHPCO Claim Office", () => {
  it("Q01: empty quote costs 5 G", () => {
    expect(runScenario(scenario(0, quote()))).toEqual({ results: [{ premium: 5 }] });
  });
  it("Q02: sword base 100 G plus first insurance and fee gives 115 G", () => {
    expect(runScenario(scenario(0, quote(item("sword")))).results).toEqual([{ premium: 115 }]);
  });
  it("Q03: amulet base 60 G gives 71 G", () => {
    expect(runScenario(scenario(0, quote(item("amulet")))).results).toEqual([{ premium: 71 }]);
  });
  it("Q04: staff base 80 G gives 93 G", () => {
    expect(runScenario(scenario(0, quote(item("staff")))).results).toEqual([{ premium: 93 }]);
  });
  it("Q05: potion base 40 G gives 49 G", () => {
    expect(runScenario(scenario(0, quote(item("potion")))).results).toEqual([{ premium: 49 }]);
  });
  it("Q06: two runes base 50 G gives 60 G", () => {
    expect(runScenario(scenario(0, quote(item("rune"), item("rune")))).results).toEqual([{ premium: 60 }]);
  });
  it("Q07: one moonstone base 25 G rounds up to 33 G", () => {
    expect(runScenario(scenario(0, quote(item("moonstone")))).results).toEqual([{ premium: 33 }]);
  });
  it("Q08: three runes base 60 G gives 71 G", () => {
    expect(runScenario(scenario(0, quote(item("rune"), item("rune"), item("rune")))).results).toEqual([{ premium: 71 }]);
  });
  it("Q09: newcomer with cursed steel sword at enchantment 3 pays 165 G", () => {
    expect(runScenario(scenario(0, quote({ type: "sword", material: "steel", cursed: true, enchantment: 3 }))).results).toEqual([{ premium: 165 }]);
  });
  it("Q10: sword enchanted exactly 5 costs 145 G", () => {
    expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 5 }))).results).toEqual([{ premium: 145 }]);
  });
  it("Q11: exactly two years earns loyalty, bringing sword premium to 95 G", () => {
    expect(runScenario(scenario(2, quote(item("sword")))).results).toEqual([{ premium: 95 }]);
  });
  it("Q12: first and second sword quotes cost 115 G and 100 G", () => {
    expect(runScenario(scenario(0, quote(item("sword")), quote(item("sword")))).results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it("Q13: a quote containing broomstick rejects the scenario (error from scenario API)", () => {
    expect(() => runScenario(scenario(0, quote(item("broomstick"))))).toThrow();
  });
  it("C01: steel sword enchanted 3 with 500 G damage pays 400 G, leaves 1600 G", () => {
    expect(runScenario(scenario(0, quote({ type: "sword", material: "steel", enchantment: 3 }), claim(0, damage("sword", 500)))).results.slice(1)).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("C02: sword policy caps successive 1500 G damages at payouts of 1400 G and 600 G", () => {
    expect(runScenario(scenario(0, quote(item("sword")), claim(0, damage("sword", 1500)), claim(0, damage("sword", 1500)))).results.slice(1)).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it("C03: 600 G amulet value gives a cap of 1200 G", () => {
    expect(runScenario(scenario(0, quote(item("amulet")), claim(0, damage("amulet", 3000)))).results.slice(1)).toEqual([{ payout: 1200, remainingCap: 0 }]);
  });
  it("C04: 800 G staff value gives a cap of 1600 G", () => {
    expect(runScenario(scenario(0, quote(item("staff")), claim(0, damage("staff", 3000)))).results.slice(1)).toEqual([{ payout: 1600, remainingCap: 0 }]);
  });
  it("C05: 400 G potion value gives a cap of 800 G", () => {
    expect(runScenario(scenario(0, quote(item("potion")), claim(0, damage("potion", 3000)))).results.slice(1)).toEqual([{ payout: 800, remainingCap: 0 }]);
  });
  it("C06: 250 G rune value and 200 G damage give payout 100 G and cap remaining 400 G", () => {
    expect(runScenario(scenario(0, quote(item("rune")), claim(0, damage("rune", 200)))).results.slice(1)).toEqual([{ payout: 100, remainingCap: 400 }]);
  });
  it("C07: 250 G moonstone value gives a cap of 500 G", () => {
    expect(runScenario(scenario(0, quote(item("moonstone")), claim(0, damage("moonstone", 3000)))).results.slice(1)).toEqual([{ payout: 500, remainingCap: 0 }]);
  });
  it("C08: sword and amulet damaged for 500 G and 300 G pay 600 G, leaving 2600 G", () => {
    expect(runScenario(scenario(0, quote(item("sword"), item("amulet")), claim(0, damage("sword", 500), damage("amulet", 300)))).results.slice(1)).toEqual([{ payout: 600, remainingCap: 2600 }]);
  });
  it("C10: two sword damages on a one-sword policy reject the whole claim (scenario API error)", () => {
    expect(() => runScenario(scenario(0, quote(item("sword")), claim(0, damage("sword", 500), damage("sword", 300))))).toThrow();
  });
  it("C11: a negative damage amount rejects the claim (scenario API error)", () => {
    expect(() => runScenario(scenario(0, quote(item("sword")), claim(0, damage("sword", -200))))).toThrow();
  });
  it("C12: dragon sword enchanted exactly 8 still halves 1000 G before deductible, paying 400 G", () => {
    expect(runScenario(scenario(0, quote({ type: "sword", material: "dragon", enchantment: 8 }), claim(0, damage("sword", 1000)))).results.slice(1)).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it("C13: reimbursement of 350.5 G rounds down to 350 G", () => {
    expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 8 }), claim(0, damage("sword", 901)))).results.slice(1)).toEqual([{ payout: 350, remainingCap: 1650 }]);
  });
  it("C15: damage below the deductible pays 0 G and leaves the cap intact", () => {
    expect(runScenario(scenario(0, quote(item("sword")), claim(0, damage("sword", 50)))).results.slice(1)).toEqual([{ payout: 0, remainingCap: 2000 }]);
  });
  it("E01: executable reads stdin and emits ordered JSON results (schema example: 59 G, 100 G, 1100 G)", () => {
    const result = cli(scenario(5,
      quote({ type: "amulet", material: "silver", enchantment: 2, cursed: false }),
      claim(0, damage("amulet", 200)),
    ));
    expect(result.status).toBe(0);
    expect(result.stdout).not.toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  describe("validation", () => {
    it("E02: failed scenario exits nonzero, describes error on stderr, and emits no results on stdout", () => {
      expectCliRejection(scenario(0, quote(item("sword")), quote(item("broomstick"))));
    });
    it("C14: fractional reimbursements are summed before rounding the claim to 701 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 8 }, { type: "sword", enchantment: 8 }), claim(0, damage("sword", 901), damage("sword", 901)))).results.slice(1)).toEqual([{ payout: 701, remainingCap: 3299 }]);
    });
    it("C09: two sword damage entries pay separately against a 4000 G cap", () => {
      expect(runScenario(scenario(0, quote(item("sword"), item("sword")), claim(0, damage("sword", 500), damage("sword", 300)))).results.slice(1)).toEqual([{ payout: 600, remainingCap: 3400 }]);
    });
    it("V01: four runes do not receive a block: base 100 G, premium 115 G", () => {
      expect(runScenario(scenario(0, quote(...copies("rune", 4)))).results).toEqual([{ premium: 115 }]);
    });
    it("V02: seven runes do not receive a block: base 175 G, 197.5 G rounds up to 198 G", () => {
      expect(runScenario(scenario(0, quote(...copies("rune", 7)))).results).toEqual([{ premium: 198 }]);
    });
    it("V03: two runes and one moonstone do not form a block: base 75 G, premium 88 G", () => {
      expect(runScenario(scenario(0, quote(...copies("rune", 2), item("moonstone")))).results).toEqual([{ premium: 88 }]);
    });
    it("V04: three runes and three moonstones form separate blocks: base 120 G, premium 137 G", () => {
      expect(runScenario(scenario(0, quote(...copies("rune", 3), ...copies("moonstone", 3)))).results).toEqual([{ premium: 137 }]);
    });
    it("V05: cursed sword and plain amulet add only 50 G curse surcharge, total 231 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", cursed: true }, item("amulet")))).results).toEqual([{ premium: 231 }]);
    });
    it("V06: a plain sword at enchantment 4 has no risk surcharge, premium 115 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 4 }))).results).toEqual([{ premium: 115 }]);
    });
    it("V07: a cursed sword at enchantment 4 adds only the curse surcharge, premium 165 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 4, cursed: true }))).results).toEqual([{ premium: 165 }]);
    });
    it("V08: both risks apply at enchantment 5 for a cursed sword, premium 195 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", enchantment: 5, cursed: true }))).results).toEqual([{ premium: 195 }]);
    });
    it("V09: loyal customer's second quote for a cursed sword enchanted 7 is 160 G", () => {
      expect(runScenario(scenario(3, quote(item("potion")), quote({ type: "sword", material: "steel", cursed: true, enchantment: 7 }))).results).toEqual([{ premium: 41 }, { premium: 160 }]);
    });
    it("V10: policy-wide discounts use the multi-item base, yielding 149 G then 125 G", () => {
      expect(runScenario(scenario(2, quote(item("sword"), item("amulet")), quote(item("sword"), item("amulet")))).results).toEqual([{ premium: 149 }, { premium: 125 }]);
    });
    it("V11: dragon sword enchanted 9 takes precedence over material, paying 400 G", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", material: "dragon", enchantment: 9 }), claim(0, damage("sword", 1000)))).results.slice(1)).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("V12: dragon sword enchanted 5 pays 700 G on 800 G damage", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", material: "dragon", enchantment: 5 }), claim(0, damage("sword", 800)))).results.slice(1)).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("V13: steel sword enchanted 9 pays 400 G on 1000 G damage", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", material: "steel", enchantment: 9 }), claim(0, damage("sword", 1000)))).results.slice(1)).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("V14: cursed sword premium 165 G does not change its 2000 G cap", () => {
      expect(runScenario(scenario(0, quote({ type: "sword", cursed: true }), claim(0, damage("sword", 3000)))).results)
        .toEqual([{ premium: 165 }, { payout: 2000, remainingCap: 0 }]);
    });
    it("V15: sword and three runes have premium 181 G and a 3500 G cap", () => {
      expect(runScenario(scenario(0, quote(item("sword"), ...copies("rune", 3)), claim(0, damage("sword", 4000)))).results)
        .toEqual([{ premium: 181 }, { payout: 3500, remainingCap: 0 }]);
    });
    it("V16: an uninsured amulet damage is rejected on a sword policy", () => {
      expect(() => runScenario(scenario(0, quote(item("sword")), claim(0, damage("amulet", 300))))).toThrow();
    });
    it("V17: an unknown damage type is rejected on a sword policy", () => {
      expect(() => runScenario(scenario(0, quote(item("sword")), claim(0, damage("broomstick", 300))))).toThrow();
    });
    it("V18: a later quote is addressed by its step index and owns an independent cap", () => {
      expect(runScenario(scenario(0,
        quote(item("sword")), claim(0, damage("sword", 1500)), quote(item("sword")),
        claim(2, damage("sword", 1500)), claim(0, damage("sword", 1500)),
      )).results).toEqual([
        { premium: 115 }, { payout: 1400, remainingCap: 600 }, { premium: 100 },
        { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
      ]);
    });
    it("V19: CLI rejects uninsured and unknown damage types with nonzero status and stderr", () => {
      expectCliRejection(scenario(0, quote(item("sword")), claim(0, damage("amulet", 300))));
      expectCliRejection(scenario(0, quote(item("sword")), claim(0, damage("broomstick", 300))));
    });
    it("V20: CLI rejects a negative damage with nonzero status and stderr", () => {
      expectCliRejection(scenario(0, quote(item("sword")), claim(0, damage("sword", -200))));
    });
    it("V21: CLI rejects excess same-type damages with nonzero status", () => {
      expectCliRejection(scenario(0, quote(item("sword")), claim(0, damage("sword", 500), damage("sword", 300))));
    });
  });
});
