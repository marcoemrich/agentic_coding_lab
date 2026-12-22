import { describe, expect, it } from 'vitest';
import { runScenario } from './claim-office.js';

describe('MHPCO Claim Office', () => {
  describe('Quoting premiums', () => {
    it('calculates base premium for a sword on first contract for new customer', () => {
      // Sword base: 100, first contract +10% -> 110, +5 fee -> 115
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 115 }]);
    });

    it('calculates base premiums for amulet, staff, potion, rune, and moonstone', () => {
      // amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 -> sum = 230
      // first contract +10% -> 253, +5 fee -> 258
      const output = runScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'amulet', material: 'silver', enchantment: 1, cursed: false },
              { type: 'staff', material: 'oak', enchantment: 2, cursed: false },
              { type: 'potion', material: 'glass', enchantment: 0, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'moonstone', material: 'crystal', enchantment: 1, cursed: false },
            ],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 258 }]);
    });

    it('offers a building block of 3 alike components at 60 G base premium', () => {
      // 3 runes: 60 G base premium instead of 75 G
      // first contract +10% -> 66, +5 fee -> 71
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
            ],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 71 }]);
    });

    it('handles 4 alike components (1 bundle of 3 + 1 single)', () => {
      // 4 runes: 60 + 25 = 85
      // first contract +10% -> 93.5, +5 fee -> 98.5 -> ceil = 99
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune' },
              { type: 'rune' },
              { type: 'rune' },
              { type: 'rune' },
            ],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 99 }]);
    });

    it('does not bundle mixed components (2 runes + 1 moonstone)', () => {
      // 3 * 25 = 75, * 1.1 = 82.5, + 5 = 87.5 -> ceil = 88
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune' },
              { type: 'rune' },
              { type: 'moonstone' },
            ],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 88 }]);
    });

    it('applies 50% cursed surcharge and 30% high enchantment surcharge (level >= 5)', () => {
      // Sword (100): cursed (+50%) + enchantment 5 (+30%) -> 180
      // First contract (+10%) -> 198, +5 fee -> 203
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'iron', enchantment: 5, cursed: true }],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 203 }]);
    });

    it('applies 20% loyalty discount for customer with >= 2 years', () => {
      // Amulet (60): loyal (-20% -> 48), first contract (+10% -> 52.8), +5 fee -> 57.8 -> ceil 58
      const output = runScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 58 }]);
    });

    it('applies 15% discount on subsequent contracts after the first', () => {
      // First quote: sword (100) * 1.1 + 5 = 115
      // Second quote: sword (100) * 0.85 + 5 = 90
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 1, cursed: false }],
          },
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 1, cursed: false }],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 115 }, { premium: 90 }]);
    });

    it('combines loyalty discount and subsequent contract discount', () => {
      // Loyal customer (5 years):
      // 1st quote: sword (100) * 0.8 * 1.1 + 5 = 88 + 5 = 93
      // 2nd quote: sword (100) * 0.8 * 0.85 + 5 = 68 + 5 = 73
      const output = runScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 1, cursed: false }],
          },
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 1, cursed: false }],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 93 }, { premium: 73 }]);
    });
  });

  describe('Processing claims', () => {
    it('deducts 100 G per claim event and tracks remaining cap (2x insurance sum)', () => {
      // Amulet insured value = 600, cap = 1200
      // Claim 1: 200 - 100 = 100 payout, 1100 remaining
      // Claim 2: 250 - 100 = 150 payout, 950 remaining
      const output = runScenario({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'fire',
              damages: [{ itemType: 'amulet', amount: 200 }],
            },
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'spell mishap',
              damages: [{ itemType: 'amulet', amount: 250 }],
            },
          },
        ],
      });
      expect(output.results).toEqual([
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ]);
    });

    it('returns 0 payout when damage is below deductible', () => {
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'potion', material: 'glass', enchantment: 1, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'drop',
              damages: [{ itemType: 'potion', amount: 80 }],
            },
          },
        ],
      });
      expect(output.results).toEqual([
        { premium: 49 },
        { payout: 0, remainingCap: 800 },
      ]);
    });

    it('caps total payout at twice the insurance sum', () => {
      // Potion value = 400, cap = 800
      // Claim 1: 600 - 100 = 500 payout, 300 remaining
      // Claim 2: 500 - 100 = 400 -> capped at 300, 0 remaining
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'potion', material: 'glass', enchantment: 1, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'explosion',
              damages: [{ itemType: 'potion', amount: 600 }],
            },
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'explosion 2',
              damages: [{ itemType: 'potion', amount: 500 }],
            },
          },
        ],
      });
      expect(output.results).toEqual([
        { premium: 49 },
        { payout: 500, remainingCap: 300 },
        { payout: 300, remainingCap: 0 },
      ]);
    });

    it('reimburses items with enchantment >= 8 at 50% of damage amount', () => {
      // Sword with enchantment 8: value 1000, cap 2000
      // Damage 500 -> 50% = 250 -> minus 100 deductible = 150
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 8, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'duel',
              damages: [{ itemType: 'sword', amount: 500 }],
            },
          },
        ],
      });
      expect(output.results[1]).toEqual({ payout: 150, remainingCap: 1850 });
    });

    it('fully reimburses items made of dragon material even with enchantment >= 8', () => {
      // Staff made of dragonbone with enchantment 9: value 800, cap 1600
      // Damage 500 -> 100% = 500 -> minus 100 deductible = 400
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'staff', material: 'dragon', enchantment: 9, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'dragonfire',
              damages: [{ itemType: 'staff', amount: 500 }],
            },
          },
        ],
      });
      expect(output.results[1]).toEqual({ payout: 400, remainingCap: 1200 });
    });

    it('handles multiple damages in a single claim with single 100 G deductible', () => {
      // Sword (1000, ench 3) + Amulet (600, ench 8) -> sum = 1600, cap = 3200
      // Damages: sword 300 (100% = 300) + amulet 200 (50% = 100) = 400
      // Minus 100 deductible = 300
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'sword', material: 'steel', enchantment: 3, cursed: false },
              { type: 'amulet', material: 'gold', enchantment: 8, cursed: false },
            ],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'ambush',
              damages: [
                { itemType: 'sword', amount: 300 },
                { itemType: 'amulet', amount: 200 },
              ],
            },
          },
        ],
      });
      expect(output.results[1]).toEqual({ payout: 300, remainingCap: 2900 });
    });

    it('handles surcharged components in a bundle of 3', () => {
      // 3 cursed runes: bundle base premium 60 * 1.5 = 90
      // First contract (+10%) -> 99, +5 fee -> 104
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune', cursed: true },
              { type: 'rune', cursed: true },
              { type: 'rune', cursed: true },
            ],
          },
        ],
      });
      expect(output.results).toEqual([{ premium: 104 }]);
    });

    it('handles claims against multiple distinct policies', () => {
      const output = runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword' }],
          },
          {
            op: 'quote',
            items: [{ type: 'potion' }],
          },
          {
            op: 'claim',
            policy: 1,
            incident: {
              cause: 'spill',
              damages: [{ itemType: 'potion', amount: 300 }],
            },
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'rust',
              damages: [{ itemType: 'sword', amount: 400 }],
            },
          },
        ],
      });
      expect(output.results).toEqual([
        { premium: 115 },
        { premium: 39 },
        { payout: 200, remainingCap: 600 },
        { payout: 300, remainingCap: 1700 },
      ]);
    });
  });
});
