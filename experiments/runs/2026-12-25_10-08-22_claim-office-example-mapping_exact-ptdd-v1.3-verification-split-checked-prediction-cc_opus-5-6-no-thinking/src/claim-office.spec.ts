import { describe, expect, it } from "vitest";
import { processScenario } from "./claim-office.js";
import type { Damage } from "./claim.js";
import type { Item } from "./item.js";

const newcomer = { yearsWithMHPCO: 0 };

function times(count: number, type: string): Item[] {
  return Array.from({ length: count }, () => ({ type }));
}

function premiumFor(items: Item[], customer = newcomer) {
  const { results } = processScenario({ customer, steps: [{ op: "quote", items }] });
  return results[0];
}

function claimsOn(items: Item[], ...damagesPerClaim: Damage[][]) {
  const claims = damagesPerClaim.map((damages) => ({
    op: "claim" as const,
    policy: 0,
    incident: { cause: "dragon", damages },
  }));
  const { results } = processScenario({ customer: newcomer, steps: [{ op: "quote", items }, ...claims] });
  return results.slice(1);
}

// Quoted premiums always include the 10 % first-insurance surcharge and the 5 G fee.
// Rejections: the specification only fixes the CLI contract (non-zero exit, stderr text);
// chosen reading at the domain level: a thrown Error.
describe("Claim Office", () => {
  describe("quote", () => {
    it("charges only the processing fee for an empty item list -- 5 G", () => {
      expect(premiumFor([])).toEqual({ premium: 5 });
    });
    it("quotes a plain sword -- 100 + 10 first insurance + 5 fee = 115 G", () => {
      expect(premiumFor([{ type: "sword" }])).toEqual({ premium: 115 });
    });
    it("quotes a plain amulet -- 60 + 6 + 5 = 71 G", () => {
      expect(premiumFor([{ type: "amulet" }])).toEqual({ premium: 71 });
    });
    it("quotes a plain staff -- 80 + 8 + 5 = 93 G", () => {
      expect(premiumFor([{ type: "staff" }])).toEqual({ premium: 93 });
    });
    it("quotes a plain potion -- 40 + 4 + 5 = 49 G", () => {
      expect(premiumFor([{ type: "potion" }])).toEqual({ premium: 49 });
    });
    it("rounds a single rune's premium up -- 25 + 2.5 + 5 = 32.5 -> 33 G", () => {
      expect(premiumFor([{ type: "rune" }])).toEqual({ premium: 33 });
    });
    it("quotes a moonstone like a rune -- 33 G", () => {
      expect(premiumFor([{ type: "moonstone" }])).toEqual({ premium: 33 });
    });
    it("offers 3 runes as a building block -- 60 + 6 + 5 = 71 G", () => {
      expect(premiumFor([{ type: "rune" }, { type: "rune" }, { type: "rune" }])).toEqual({ premium: 71 });
    });
    it("adds 50 % for a cursed sword (newcomer) -- 100 + 50 + 10 + 5 = 165 G", () => {
      expect(premiumFor([{ type: "sword", material: "steel", enchantment: 3, cursed: true }])).toEqual({ premium: 165 });
    });
    it("adds 30 % at exactly enchantment 5 -- 100 + 30 + 10 + 5 = 145 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5 }])).toEqual({ premium: 145 });
    });
    it("grants the loyalty discount at exactly 2 years -- 100 - 20 + 10 + 5 = 95 G", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 2 })).toEqual({ premium: 95 });
    });
    it("grants the follow-up discount on the second quote -- 100 + 10 - 15 + 5 = 100 G", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const { results } = processScenario({ customer: newcomer, steps: [quote, quote] });
      expect(results).toEqual([{ premium: 115 }, { premium: 100 }]);
    });
    it("throws when quoting an unknown item type -- broomstick", () => {
      expect(() => premiumFor([{ type: "broomstick" }])).toThrow(/broomstick/);
    });
  });

  describe("claim", () => {
    it("reimburses a regular sword minus the deductible -- 500 -> payout 400, remaining cap 1600", () => {
      const sword = { type: "sword", material: "steel", enchantment: 3 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 500 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("reimburses a rune insured at 250 G -- 200 -> payout 100, remaining cap 400", () => {
      expect(claimsOn([{ type: "rune" }], [{ itemType: "rune", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it("reimburses a moonstone insured at 250 G -- 200 -> payout 100, remaining cap 400", () => {
      expect(claimsOn([{ type: "moonstone" }], [{ itemType: "moonstone", amount: 200 }])).toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it("reimburses a staff insured at 800 G -- 300 -> payout 200, remaining cap 1400", () => {
      expect(claimsOn([{ type: "staff" }], [{ itemType: "staff", amount: 300 }])).toEqual([{ payout: 200, remainingCap: 1400 }]);
    });
    it("reimburses a potion insured at 400 G -- 300 -> payout 200, remaining cap 600", () => {
      expect(claimsOn([{ type: "potion" }], [{ itemType: "potion", amount: 300 }])).toEqual([{ payout: 200, remainingCap: 600 }]);
    });
    it("applies the deductible once per damaged item -- sword 500 + amulet 300 -> payout 600, remaining cap 2600", () => {
      const damages = [{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 300 }];
      expect(claimsOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([{ payout: 600, remainingCap: 2600 }]);
    });
    it("reimburses 50 % for a steel sword of enchantment 9 -- 1000 -> payout 400", () => {
      const sword = { type: "sword", material: "steel", enchantment: 9 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("rounds the payout down -- 901 at 50 % minus 100 = 350.5 -> 350 G", () => {
      const sword = { type: "sword", enchantment: 9 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 901 }])).toEqual([{ payout: 350, remainingCap: 1650 }]);
    });
    it("reduces a second claim to the remaining cap -- 1500 twice -> 1400/600, then 600/0", () => {
      const damages = [{ itemType: "sword", amount: 1500 }];
      expect(claimsOn([{ type: "sword" }], damages, damages)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
    it("pays nothing for damage below the deductible (reading: never a negative payout) -- 50 -> 0", () => {
      expect(claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: 50 }])).toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it("throws when the damaged item is not part of the policy -- amulet damaged, only sword insured", () => {
      expect(() => claimsOn([{ type: "sword" }], [{ itemType: "amulet", amount: 300 }])).toThrow(/amulet/);
    });
    it("throws when a type is damaged more often than insured -- two sword damages, one sword", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(() => claimsOn([{ type: "sword" }], [damage, damage])).toThrow(/sword/);
    });
    it("throws for a negative damage amount -- -200", () => {
      expect(() => claimsOn([{ type: "sword" }], [{ itemType: "sword", amount: -200 }])).toThrow(/-200/);
    });
    it("throws when the claim's policy is not an earlier quote step (reading: invalid reference is rejected)", () => {
      const claim = { op: "claim" as const, policy: 7, incident: { cause: "fire", damages: [] } };
      const steps = [{ op: "quote" as const, items: [{ type: "sword" }] }, claim];
      expect(() => processScenario({ customer: newcomer, steps })).toThrow(/no policy.*7/i);
    });
  });

  describe("validation", () => {
    it("sums the base premiums of several items -- sword + amulet: 160 + 16 + 5 = 181 G", () => {
      expect(premiumFor([{ type: "sword" }, { type: "amulet" }])).toEqual({ premium: 181 });
    });
    it("gives no block for 2 runes -- 50 + 5 + 5 = 60 G", () => {
      expect(premiumFor(times(2, "rune"))).toEqual({ premium: 60 });
    });
    it("gives no block for 4 runes -- 100 + 10 + 5 = 115 G", () => {
      expect(premiumFor(times(4, "rune"))).toEqual({ premium: 115 });
    });
    it("gives no block for 6 runes (block requires exactly 3) -- 150 + 15 + 5 = 170 G", () => {
      expect(premiumFor(times(6, "rune"))).toEqual({ premium: 170 });
    });
    it("gives no block for 7 runes and rounds up -- 175 + 17.5 + 5 = 197.5 -> 198 G", () => {
      expect(premiumFor(times(7, "rune"))).toEqual({ premium: 198 });
    });
    it("gives no block for 2 runes + 1 moonstone -- 75 + 7.5 + 5 = 87.5 -> 88 G", () => {
      expect(premiumFor([...times(2, "rune"), { type: "moonstone" }])).toEqual({ premium: 88 });
    });
    it("gives no block for 3 swords, which are not components -- 300 + 30 + 5 = 335 G", () => {
      expect(premiumFor(times(3, "sword"))).toEqual({ premium: 335 });
    });
    it("gives two blocks for 3 runes + 3 moonstones -- 120 + 12 + 5 = 137 G", () => {
      expect(premiumFor([...times(3, "rune"), ...times(3, "moonstone")])).toEqual({ premium: 137 });
    });
    it("applies the curse surcharge to the cursed item only -- cursed sword + amulet: 160 + 50 + 16 + 5 = 231 G", () => {
      expect(premiumFor([{ type: "sword", cursed: true }, { type: "amulet" }])).toEqual({ premium: 231 });
    });
    it("adds no surcharge at enchantment 4 -- 115 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4 }])).toEqual({ premium: 115 });
    });
    it("adds only the curse surcharge at enchantment 4 -- 165 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 4, cursed: true }])).toEqual({ premium: 165 });
    });
    it("adds both surcharges to a cursed sword of enchantment 5 -- 195 G", () => {
      expect(premiumFor([{ type: "sword", enchantment: 5, cursed: true }])).toEqual({ premium: 195 });
    });
    it("grants no loyalty discount at 1 year -- 115 G", () => {
      expect(premiumFor([{ type: "sword" }], { yearsWithMHPCO: 1 })).toEqual({ premium: 115 });
    });
    it("stacks all modifiers on a long-standing customer's second contract -- 160 G", () => {
      const { results } = processScenario({
        customer: { yearsWithMHPCO: 3 },
        steps: [
          { op: "quote", items: [] },
          { op: "quote", items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }] },
        ],
      });
      expect(results[1]).toEqual({ premium: 160 });
    });
    it("grants the follow-up discount on a third quote too -- 100 G", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const { results } = processScenario({ customer: newcomer, steps: [quote, quote, quote] });
      expect(results[2]).toEqual({ premium: 100 });
    });
    it("does not count a claim as a contract and refers to policies by step index -- quote, claim, quote, claim", () => {
      const sword = { op: "quote" as const, items: [{ type: "sword" }] };
      const amulet = { op: "quote" as const, items: [{ type: "amulet" }] };
      const claim = (policy: number, itemType: string) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "fire", damages: [{ itemType, amount: 200 }] },
      });
      const steps = [sword, claim(0, "sword"), amulet, claim(2, "amulet")];
      expect(processScenario({ customer: newcomer, steps }).results).toEqual([
        { premium: 115 },
        { payout: 100, remainingCap: 1900 },
        { premium: 62 },
        { payout: 100, remainingCap: 1100 },
      ]);
    });
    it("applies 50 % to dragon material at exactly enchantment 8 -- 1000 -> 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 8 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("applies 50 % to dragon material at enchantment 9 -- 1000 -> 400", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 9 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it("fully reimburses dragon material at enchantment 5 -- 800 -> 700", () => {
      const sword = { type: "sword", material: "dragon", enchantment: 5 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 800 }])).toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it("fully reimburses a steel sword of enchantment 7 -- 1000 -> 900", () => {
      const sword = { type: "sword", material: "steel", enchantment: 7 };
      expect(claimsOn([sword], [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 900, remainingCap: 1100 }]);
    });
    it("insures two swords for 2000 G with a deductible each -- 500 + 500 -> payout 800, remaining cap 3200", () => {
      const damage = { itemType: "sword", amount: 500 };
      expect(claimsOn(times(2, "sword"), [damage, damage])).toEqual([{ payout: 800, remainingCap: 3200 }]);
    });
    it("matches damages to same-type items in policy order (reading) -- enchantment 9 then 3, one damage of 1000 -> 400", () => {
      const swords = [{ type: "sword", enchantment: 9 }, { type: "sword", enchantment: 3 }];
      expect(claimsOn(swords, [{ itemType: "sword", amount: 1000 }])).toEqual([{ payout: 400, remainingCap: 3600 }]);
    });
    it("does not offset a small damage against another item (reading) -- sword 500 + amulet 50 -> 400", () => {
      const damages = [{ itemType: "sword", amount: 500 }, { itemType: "amulet", amount: 50 }];
      expect(claimsOn([{ type: "sword" }, { type: "amulet" }], damages)).toEqual([{ payout: 400, remainingCap: 2800 }]);
    });
    it("rounds only the final payout -- 350.5 + 350.5 = 701 G", () => {
      const sword = { type: "sword", enchantment: 9 };
      const damage = { itemType: "sword", amount: 901 };
      expect(claimsOn([sword, sword], [damage, damage])).toEqual([{ payout: 701, remainingCap: 3299 }]);
    });
    it("does not raise the cap for a cursed sword -- 500 -> remaining cap 1600", () => {
      expect(claimsOn([{ type: "sword", cursed: true }], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 1600 },
      ]);
    });
    it("keeps the block discount out of the insurance sum -- sword + 3 runes, 500 -> remaining cap 3100", () => {
      expect(claimsOn([{ type: "sword" }, ...times(3, "rune")], [{ itemType: "sword", amount: 500 }])).toEqual([
        { payout: 400, remainingCap: 3100 },
      ]);
    });
    it("keeps a separate cap per policy -- two sword policies, 1500 each -> remaining cap 600 each", () => {
      const quote = { op: "quote" as const, items: [{ type: "sword" }] };
      const claim = (policy: number) => ({
        op: "claim" as const,
        policy,
        incident: { cause: "dragon", damages: [{ itemType: "sword", amount: 1500 }] },
      });
      const { results } = processScenario({ customer: newcomer, steps: [quote, quote, claim(0), claim(1)] });
      expect(results.slice(2)).toEqual([
        { payout: 1400, remainingCap: 600 },
        { payout: 1400, remainingCap: 600 },
      ]);
    });
    it("throws for a damage with an unknown item type -- broomstick", () => {
      expect(() => claimsOn([{ type: "sword" }], [{ itemType: "broomstick", amount: 300 }])).toThrow(/broomstick/);
    });
  });
});
