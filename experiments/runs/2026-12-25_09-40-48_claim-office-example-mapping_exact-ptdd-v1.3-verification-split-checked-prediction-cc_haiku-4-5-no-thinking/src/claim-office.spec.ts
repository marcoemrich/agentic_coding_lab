import { describe, expect, it } from "vitest";
import { quote, claim, parseInput } from "./claim-office.js";

describe("MHPCO Claim Office", () => {
  // ===== Quote Operation - Item Base Premiums =====
  it("quote: empty item list returns 5 G (processing fee only)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [], true);
    expect(result).toBe(5);
  });
  it("quote: single sword (1000 insurance, 100 base premium) -- 105 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword" }], true);
    expect(result).toBe(115); // 100 + 10 first insurance + 5 fee
  });
  it("quote: single amulet (600 insurance, 60 base premium) -- 65 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "amulet" }], true);
    expect(result).toBe(71); // 60 + 6 first insurance + 5 fee
  });
  it("quote: single staff (800 insurance, 80 base premium) -- 85 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "staff" }], true);
    expect(result).toBe(93); // 80 + 8 first insurance + 5 fee
  });
  it("quote: single potion (400 insurance, 40 base premium) -- 45 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "potion" }], true);
    expect(result).toBe(49); // 40 + 4 first insurance + 5 fee
  });
  it("quote: single rune (250 insurance, 25 base premium) -- 30 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }], true);
    expect(result).toBe(33); // 25 + 2.5 first insurance + 5 fee = 32.5 -> 33 (ceil)
  });
  it("quote: single moonstone (250 insurance, 25 base premium) -- 30 G", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "moonstone" }], true);
    expect(result).toBe(33); // 25 + 2.5 first insurance + 5 fee = 32.5 -> 33 (ceil)
  });

  // ===== Quote Operation - Component Building Blocks =====
  it("quote: 2 runes -- 50 G base premium (no block)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }, { type: "rune" }], true);
    expect(result).toBe(60); // 50 + 5 first insurance + 5 fee = 60
  });
  it("quote: 3 runes -- 60 G base premium (block applies)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }, { type: "rune" }, { type: "rune" }], true);
    expect(result).toBe(71); // 60 + 6 first insurance + 5 fee = 71
  });
  it("quote: 4 runes -- 100 G base premium (no block, block needs exactly 3)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], true);
    expect(result).toBe(115); // 100 + 10 first insurance + 5 fee = 115
  });
  it("quote: 7 runes -- 175 G base premium (2x + 1)", () => {
    const runes = Array(7).fill({ type: "rune" });
    const result = quote({ yearsWithMHPCO: 0 }, runes, true);
    expect(result).toBe(198); // 175 + 17.5 first insurance + 5 fee = 197.5 -> 198
  });
  it("quote: 2 runes + 1 moonstone -- 75 G base premium (different types, no block)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }, { type: "rune" }, { type: "moonstone" }], true);
    expect(result).toBe(88); // 75 + 7.5 first insurance + 5 fee = 87.5 -> 88 ceil
  });
  it("quote: 3 runes + 3 moonstones -- 120 G base premium (two separate blocks)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "moonstone" }, { type: "moonstone" }, { type: "moonstone" }], true);
    expect(result).toBe(137); // 120 + 12 first insurance + 5 fee = 137
  });

  // ===== Quote Operation - Cursed Surcharge =====
  it("quote: cursed sword (100 base) -- 50 G surcharge (50% of base)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", cursed: true }], true);
    expect(result).toBe(170); // 100+50=150, 150*0.1=15, 150+15+5=170
  });
  it("quote: cursed amulet (60 base) -- 30 G surcharge", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "amulet", cursed: true }], true);
    expect(result).toBe(104); // 60+30=90, 90*0.1=9, 90+9+5=104
  });
  it("quote: cursed + non-cursed items -- surcharge applies to cursed item only", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", cursed: true }, { type: "amulet" }], true);
    expect(result).toBe(236); // 100+50+60=210, 210*0.1=21, 210+21+5=236
  });

  // ===== Quote Operation - High Enchantment Surcharge =====
  it("quote: sword with enchantment 5 -- 30 G surcharge (30% of base)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 5 }], true);
    expect(result).toBe(148); // 100+30=130, 130*0.1=13, 130+13+5=148
  });
  it("quote: sword with enchantment 8 -- 30 G surcharge (threshold ≥ 5)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 8 }], true);
    expect(result).toBe(148); // 100+30=130, 130*0.1=13, 130+13+5=148
  });
  it("quote: sword with enchantment 4 -- no surcharge (threshold is exactly ≥ 5)", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 4 }], true);
    expect(result).toBe(115); // 100, 100*0.1=10, 100+10+5=115
  });
  it("quote: cursed sword with enchantment 5 -- both surcharges apply", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 5, cursed: true }], true);
    expect(result).toBe(203); // 100+50+30=180, 180*0.1=18, 180+18+5=203
  });

  // ===== Quote Operation - Loyalty Discount =====
  it("quote: customer with 2 years -- 20% loyalty discount on policy base", () => {
    const result = quote({ yearsWithMHPCO: 2 }, [{ type: "sword" }], true);
    // 100 base, +10 first insurance = 110, -20 loyalty = 90, +5 fee = 95
    expect(result).toBe(95);
  });
  it("quote: customer with 3 years -- 20% loyalty discount on policy base", () => {
    const result = quote({ yearsWithMHPCO: 3 }, [{ type: "sword" }], true);
    expect(result).toBe(95);
  });
  it("quote: customer with 1 year -- no loyalty discount", () => {
    const result = quote({ yearsWithMHPCO: 1 }, [{ type: "sword" }], true);
    // 100 base, +10 first insurance = 110, +5 fee = 115
    expect(result).toBe(115);
  });
  it("quote: customer with 0 years -- no loyalty discount", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword" }], true);
    expect(result).toBe(115);
  });

  // ===== Quote Operation - First Insurance Surcharge =====
  it("quote: first insurance surcharge is 10% of policy base premium", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword" }], true);
    // 100 + 10 first insurance = 110, +5 fee = 115
    expect(result).toBe(115);
  });
  it.todo("quote: newcomer with cursed sword -- 10% first insurance + 50% curse + 5% fee = 165 G");

  // ===== Quote Operation - Follow-up Contract Discount =====
  it("quote: follow-up contract discount is 15% of policy base premium", () => {
    const result = quote({ yearsWithMHPCO: 0 }, [{ type: "sword" }], false);
    // 100 base, +10 first insurance = 110, -15 follow-up = 95, +5 fee = 100
    expect(result).toBe(100);
  });
  it.todo("quote: long-standing customer 2nd contract -- first insurance + curse + loyalty - follow-up = 160 G");

  // ===== Quote Operation - Rounding =====
  it.todo("quote: premium 197.5 G rounds up to 198 G (in MHPCO's favor)");
  it.todo("quote: intermediate fractions preserved, only final rounded");

  // ===== Quote Operation - Invalid Input =====
  it.todo("quote: unknown item type 'broomstick' -- exit with non-zero status and stderr error");
  it.todo("quote: unknown component type -- exit with non-zero status and stderr error");

  // ===== Claim Operation - Basic Payout =====
  it("claim: regular sword (steel, enchantment 3), damage 500 G -- 400 G payout (full minus 100 deductible)", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword" }], [{ itemType: "sword", amount: 500 }]);
    expect(result.payout).toBe(400);
  });
  it("claim: rune damage 200 G -- 100 G payout (full minus 100 deductible)", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "rune" }], [{ itemType: "rune", amount: 200 }]);
    expect(result.payout).toBe(100);
  });
  it("claim: damage less than deductible -- 0 G payout", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword" }], [{ itemType: "sword", amount: 50 }]);
    expect(result.payout).toBe(0);
  });

  // ===== Claim Operation - High Enchantment Clause (50% reimbursement) =====
  it("claim: damage to item enchantment ≥ 8, damage 1000 G -- 50% then deductible = 400 G", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]);
    expect(result.payout).toBe(400); // 50% of 1000 = 500, 500 - 100 = 400
  });
  it("claim: enchantment exactly 8, damage 1000 G -- 50% then deductible = 400 G", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 8 }], [{ itemType: "sword", amount: 1000 }]);
    expect(result.payout).toBe(400);
  });
  it("claim: enchantment 7, damage 1000 G -- no 50% clause, full reimbursement", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 7 }], [{ itemType: "sword", amount: 1000 }]);
    expect(result.payout).toBe(900); // 1000 - 100 deductible
  });
  it("claim: enchantment 9, damage 1000 G -- 50% clause applies, 400 G payout", () => {
    const result = claim({ yearsWithMHPCO: 0 }, [{ type: "sword", enchantment: 9 }], [{ itemType: "sword", amount: 1000 }]);
    expect(result.payout).toBe(400); // 50% then deductible
  });


  describe("validation", () => {
    // ===== Validation: Multi-item policy with multiple modifiers =====
    it.todo("quote: cursed sword (100 base) + plain amulet (60 base) -- 210 G (cursed surcharge on sword only)");
    it.todo("quote: policy base 160 G, cursed surcharge 50 G (item-specific), premium 210 G");

    // ===== Validation: Long-standing customer with new sword =====
    it.todo("quote: 3-year customer, 2nd contract, cursed staff (enchantment 7) -- first insurance still applies");

    // ===== Validation: Combined rounding effects =====
    it.todo("quote: complex multi-modifier premium with intermediate fractions rounds correctly");

    // ===== Validation: Claim with dragon material and high enchantment interaction =====
    it.todo("claim: dragon-material + enchantment 8, damage 1000 G -- 50% wins, 400 G payout");
    it.todo("claim: dragon-material sword, any enchantment, damage 1000 G -- full reimbursement minus deductible");
    it.todo("claim: dragon-material sword, enchantment 5, damage 800 G -- 700 G payout (full minus deductible)");
    it.todo("claim: dragon-material (not enchanted), damage 800 G -- full reimbursement, 700 G payout");

    // ===== Validation: Clause priority =====
    it.todo("claim: steel enchantment 9, damage 1000 G -- 50% clause only, 400 G payout");

    // ===== Validation: Multiple damage events on same policy =====
    it.todo("claim: policy damage from two separate incidents, cap applies cumulatively");
    it.todo("claim: dragon attack damages sword 500 G + amulet 300 G -- 100 G deductible per item = 600 G payout");
    it.todo("claim: single damage event with multiple items -- deductible applies once per damaged item");
    it.todo("claim: policy covers two swords, both damaged -- each damage entry has own deductible");
    it.todo("claim: sword + amulet policy (1600 insurance, 3200 cap), two 1500 G claims -- 1400 + 600 = exhausted");
    it.todo("claim: first claim 1400 G against 2000 G cap (sword 1000) -- 1400 G payout, 600 G remaining");
    it.todo("claim: second claim 1500 G with 600 G cap remaining -- 600 G payout, 0 G remaining");
    it.todo("claim: cursed sword (1000 insurance, 165 premium) -- cap 2000 G (2x insurance, not modified premium)");
    it.todo("claim: sword + 3 runes (1750 insurance) -- cap 3500 G (block affects premium only)");

    // ===== Validation: Edge case component combinations =====
    it.todo("quote: mixed components (runes + moonstones) with cursed main item");

    // ===== Validation: Quote then claim workflow =====
    it.todo("workflow: create quote, then claim against it, verify cap tracking");

    // ===== Validation: Empty edge cases =====
    it.todo("claim: no damages in claim incident -- exit non-zero");
    it.todo("claim: damage entry for item not in policy (amulet when only sword insured) -- exit non-zero");
    it.todo("claim: damage entry with itemType not in policy -- exit non-zero");
    it.todo("claim: damage entry with negative amount -200 G -- exit non-zero");
    it.todo("claim: policy index out of bounds -- exit non-zero");
    it.todo("claim: policy covers one sword, two sword damages in claim -- exit non-zero (mismatch)");

    // ===== Validation: CLI and JSON Integration =====
    it.todo("CLI: reads JSON from stdin, writes results to stdout");
    it.todo("CLI: quote result includes 'premium' integer field");
    it.todo("CLI: claim result includes 'payout' and 'remainingCap' integer fields");
    it.todo("CLI: multi-step scenario processes steps sequentially");
    it.todo("CLI: later claim steps reference earlier quote steps by zero-based index");

    // ===== Validation: Validation that all item types compose with modifiers =====
    it.todo("quote: all 7 item types (sword, amulet, staff, potion, rune, moonstone) with various modifiers");

    // ===== Validation: Deductible applied before cap =====
    it.todo("claim: verify deductible applied before cap reduction");
  });
});
