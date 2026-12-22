import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
type Step = { op: "quote"; items: Item[] } | {
  op: "claim"; policy: number;
  incident: { cause: string; damages: { itemType: string; amount: number }[] };
};
type Scenario = { customer: { yearsWithMHPCO: number }; steps: Step[] };
type Example = { name: string; input: Scenario; results?: object[]; rejects?: boolean };

const quote = (...items: Item[]): Step => ({ op: "quote", items });
const item = (type: string, extra: Partial<Item> = {}): Item => ({ type, ...extra });
const copies = (count: number, type: string): Item[] => Array.from({ length: count }, () => item(type));
const claim = (damages: [string, number][], policy = 0): Step => ({
  op: "claim", policy,
  incident: { cause: "dragon attack", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const scenario = (steps: Step[], yearsWithMHPCO = 0): Scenario => ({ customer: { yearsWithMHPCO }, steps });
const premium = (value: number) => ({ premium: value });
const payout = (value: number, remainingCap: number) => ({ payout: value, remainingCap });

const examples: Example[] = [
  { name: "empty item list costs only the 5 G processing fee", input: scenario([quote()]), results: [premium(5)] },
  { name: "sword base 100 G plus first insurance gives 115 G", input: scenario([quote(item("sword"))]), results: [premium(115)] },
  { name: "amulet base 60 G plus first insurance gives 71 G", input: scenario([quote(item("amulet"))]), results: [premium(71)] },
  { name: "staff base 80 G plus first insurance gives 93 G", input: scenario([quote(item("staff"))]), results: [premium(93)] },
  { name: "potion base 40 G plus first insurance gives 49 G", input: scenario([quote(item("potion"))]), results: [premium(49)] },
  { name: "rune base 25 G rounds final 32.5 G up to 33 G", input: scenario([quote(item("rune"))]), results: [premium(33)] },
  { name: "moonstone base 25 G rounds final 32.5 G up to 33 G", input: scenario([quote(item("moonstone"))]), results: [premium(33)] },
  { name: "2 runes base 50 G gives premium 60 G without intermediate rounding", input: scenario([quote(...copies(2, "rune"))]), results: [premium(60)] },
  { name: "exactly 3 runes block base 60 G gives premium 71 G", input: scenario([quote(...copies(3, "rune"))]), results: [premium(71)] },
  { name: "4 runes have no block: base 100 G and premium 115 G", input: scenario([quote(...copies(4, "rune"))]), results: [premium(115)] },
  { name: "7 runes have no blocks: base 175 G and premium 198 G from 197.5", input: scenario([quote(...copies(7, "rune"))]), results: [premium(198)] },
  { name: "2 runes and 1 moonstone are not alike: base 75 G and premium 88 G", input: scenario([quote(...copies(2, "rune"), item("moonstone"))]), results: [premium(88)] },
  { name: "3 runes and 3 moonstones form separate blocks: base 120 G and premium 137 G", input: scenario([quote(...copies(3, "rune"), ...copies(3, "moonstone"))]), results: [premium(137)] },
  { name: "newcomer cursed steel sword enchantment 3 costs 165 G", input: scenario([quote(item("sword", { cursed: true, material: "steel", enchantment: 3 }))]), results: [premium(165)] },
  { name: "cursed sword and plain amulet: base 160 G plus curse 50 G gives premium 231 G", input: scenario([quote(item("sword", { cursed: true }), item("amulet"))]), results: [premium(231)] },
  { name: "enchantment exactly 5 adds 30 percent to sword: premium 145 G", input: scenario([quote(item("sword", { enchantment: 5 }))]), results: [premium(145)] },
  { name: "cursed enchantment 5 sword stacks both surcharges: premium 195 G", input: scenario([quote(item("sword", { enchantment: 5, cursed: true }))]), results: [premium(195)] },
  { name: "enchantment 4 adds no surcharge: premium 115 G", input: scenario([quote(item("sword", { enchantment: 4 }))]), results: [premium(115)] },
  { name: "cursed enchantment 4 sword adds curse only: premium 165 G", input: scenario([quote(item("sword", { enchantment: 4, cursed: true }))]), results: [premium(165)] },
  { name: "exactly 2 customer years earns 20 percent loyalty: sword premium 95 G", input: scenario([quote(item("sword"))], 2), results: [premium(95)] },
  { name: "1 customer year earns no loyalty: sword premium 115 G", input: scenario([quote(item("sword"))], 1), results: [premium(115)] },
  { name: "second quote at 3 years keeps first insurance and discounts follow-up: cursed enchanted sword 160 G", input: scenario([quote(), quote(item("sword", { material: "steel", enchantment: 7, cursed: true }))], 3), results: [premium(5), premium(160)] },
  { name: "policy-wide discounts use base, item enchantment uses affected item: second mixed quote 205 G", input: scenario([quote(), quote(item("sword", { cursed: true, enchantment: 5 }), item("amulet"))], 2), results: [premium(5), premium(205)] },
  ...([
    ["sword", 115, 2000], ["amulet", 71, 1200], ["staff", 93, 1600],
    ["potion", 49, 800], ["rune", 33, 500], ["moonstone", 33, 500],
  ] as const).map(([type, cost, cap]) => ({
    name: `${type} policy uses unmodified insurance value: cap ${cap} G`,
    input: scenario([quote(item(type)), claim([[type, 10000]])]),
    results: [premium(cost), payout(cap, 0)],
  })),
  { name: "regular steel sword enchantment 3 damage 500 pays 400 G", input: scenario([quote(item("sword", { material: "steel", enchantment: 3 })), claim([["sword", 500]])]), results: [premium(115), payout(400, 1600)] },
  { name: "rune damage 200 pays 100 G with remaining cap 400 G", input: scenario([quote(item("rune")), claim([["rune", 200]])]), results: [premium(33), payout(100, 400)] },
  { name: "dragon sword exactly enchantment 8 damage 1000 pays 400 G", input: scenario([quote(item("sword", { material: "dragon", enchantment: 8 })), claim([["sword", 1000]])]), results: [premium(145), payout(400, 1600)] },
  { name: "dragon sword enchantment 9 damage 1000 pays 400 G: half rule wins", input: scenario([quote(item("sword", { material: "dragon", enchantment: 9 })), claim([["sword", 1000]])]), results: [premium(145), payout(400, 1600)] },
  { name: "dragon sword enchantment 5 damage 800 pays full less deductible: 700 G", input: scenario([quote(item("sword", { material: "dragon", enchantment: 5 })), claim([["sword", 800]])]), results: [premium(145), payout(700, 1300)] },
  { name: "steel sword enchantment 9 damage 1000 pays 400 G", input: scenario([quote(item("sword", { material: "steel", enchantment: 9 })), claim([["sword", 1000]])]), results: [premium(145), payout(400, 1600)] },
  { name: "sword 500 and amulet 300 damage deduct separately: payout 600 G from cap 3200 G", input: scenario([quote(item("sword"), item("amulet")), claim([["sword", 500], ["amulet", 300]])]), results: [premium(181), payout(600, 2600)] },
  { name: "two swords have sum 2000 G cap 4000 G and separate 100 G deductibles", input: scenario([quote(...copies(2, "sword")), claim([["sword", 500], ["sword", 300]])]), results: [premium(225), payout(600, 3400)] },
  { name: "cursed sword premium 165 G does not increase cap 2000 G", input: scenario([quote(item("sword", { cursed: true })), claim([["sword", 3000]])]), results: [premium(165), payout(2000, 0)] },
  { name: "sword and 3 runes block retain insurance sum 1750 G cap 3500 G", input: scenario([quote(item("sword"), ...copies(3, "rune")), claim([["sword", 10000]])]), results: [premium(181), payout(3500, 0)] },
  { name: "successive sword claims 1500 G pay 1400 then 600 G and exhaust cap", input: scenario([quote(item("sword")), claim([["sword", 1500]]), claim([["sword", 1500]]), claim([["sword", 1500]])]), results: [premium(115), payout(1400, 600), payout(600, 0), payout(0, 0)] },
  { name: "payout 350.5 G rounds down to 350 G only at final result", input: scenario([quote(item("sword", { enchantment: 8 })), claim([["sword", 901]])]), results: [premium(145), payout(350, 1650)] },
  { name: "two fractional reimbursements combine before rounding: payout 701 G", input: scenario([quote(...copies(2, "sword").map(i => ({ ...i, enchantment: 8 }))), claim([["sword", 901], ["sword", 901]])]), results: [premium(285), payout(701, 3299)] },
  { name: "claims refer to quote step index, not contract count; claims do not add contracts", input: scenario([quote(item("sword")), claim([["sword", 200]]), quote(item("amulet")), claim([["amulet", 200]], 2), claim([["sword", 200]])]), results: [premium(115), payout(100, 1900), premium(62), payout(100, 1100), payout(100, 1800)] },
  { name: "schema example: 5-year silver amulet quote 59 G and fire claim 100 G remaining 1100 G", input: { customer: { yearsWithMHPCO: 5 }, steps: [quote(item("amulet", { material: "silver", enchantment: 2, cursed: false })), { op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] } }] }, results: [premium(59), payout(100, 1100)] },
  { name: "unknown quote type broomstick exits nonzero with stderr and no stdout results", input: scenario([quote(item("broomstick"))]), rejects: true },
  { name: "uninsured amulet damage rejects whole claim with nonzero exit and stderr", input: scenario([quote(item("sword")), claim([["amulet", 200]])]), rejects: true },
  { name: "unknown damage type rejects whole claim with nonzero exit and stderr", input: scenario([quote(item("sword")), claim([["broomstick", 200]])]), rejects: true },
  { name: "two sword damages with only one insured reject whole claim (chosen atomic CLI failure)", input: scenario([quote(item("sword")), claim([["sword", 200], ["sword", 200]])]), rejects: true },
  { name: "negative damage -200 rejects whole claim with nonzero exit and stderr", input: scenario([quote(item("sword")), claim([["sword", -200]])]), rejects: true },
];

describe("MHPCO claim-office CLI", () => {
  examples.forEach(example => {
    it(example.name, () => {
      const result = spawnSync("./claim-office", [], { input: JSON.stringify(example.input), encoding: "utf8" });
      if (example.rejects) {
        expect(result.status).not.toBe(0);
        expect(result.stderr.trim()).not.toBe("");
        expect(result.stdout).toBe("");
      } else {
        expect(result.error).toBeUndefined();
        expect(result.status, result.stderr).toBe(0);
        expect(JSON.parse(result.stdout)).toEqual({ results: example.results });
      }
    });
  });
});
