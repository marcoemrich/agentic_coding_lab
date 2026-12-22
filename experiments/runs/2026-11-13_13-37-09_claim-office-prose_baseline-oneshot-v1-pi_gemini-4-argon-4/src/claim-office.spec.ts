import { describe, expect, it } from 'vitest';
import { runCli } from './cli.js';
import { executeScenario } from './engine.js';

describe('MHPCO Claim Office', () => {
  describe('Quoting a premium', () => {
    it('calculates base premiums for main items and first contract surcharge + processing fee', () => {
      // Sword: base 100, first contract +10% -> 110 + 5 fee = 115
      const result = executeScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      });
      expect(result).toEqual({ results: [{ premium: 115 }] });
    });

    it('calculates base premiums for amulet, staff, potion, rune, and moonstone', () => {
      // amulet (60) + staff (80) + potion (40) + rune (25) + moonstone (25) = 230
      // first contract +10% -> 253 + 5 = 258
      const result = executeScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'amulet', material: 'silver', enchantment: 1, cursed: false },
              { type: 'staff', material: 'oak', enchantment: 2, cursed: false },
              { type: 'potion', material: 'glass', enchantment: 0, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 0, cursed: false },
              { type: 'moonstone', material: 'gem', enchantment: 0, cursed: false },
            ],
          },
        ],
      });
      expect(result).toEqual({ results: [{ premium: 258 }] });
    });

    it('applies special base premium of 60 G for a building block of 3 alike components', () => {
      // 3 runes -> 60 G, + 1 extra rune -> 25 G, + 2 moonstones -> 50 G = 135 G
      // first contract +10% -> 148.5 + 5 = 153.5 -> ceil in MHPCO favor = 154
      const result = executeScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune', enchantment: 1, cursed: false },
              { type: 'rune', enchantment: 1, cursed: false },
              { type: 'rune', enchantment: 1, cursed: false },
              { type: 'rune', enchantment: 1, cursed: false },
              { type: 'moonstone', enchantment: 1, cursed: false },
              { type: 'moonstone', enchantment: 1, cursed: false },
            ],
          },
        ],
      });
      expect(result).toEqual({ results: [{ premium: 154 }] });
    });

    it('applies cursed (50%) and high enchantment (>=5, 30%) surcharges', () => {
      // sword: base 100, cursed (+50%) + enchanted 5 (+30%) -> 100 * 1.8 = 180
      // first contract +10% -> 198 + 5 = 203
      const result = executeScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'iron', enchantment: 5, cursed: true }],
          },
        ],
      });
      expect(result).toEqual({ results: [{ premium: 203 }] });
    });

    it('applies loyalty discount (20% for >= 2 years) and subsequent contract discount (15%)', () => {
      // First quote: amulet (60) * 0.8 (loyalty) * 1.1 (first) + 5 = 52.8 + 5 = 57.8 -> 58
      // Second quote: sword (100) * 0.8 (loyalty) * 0.85 (subsequent) + 5 = 68 + 5 = 73
      const result = executeScenario({
        customer: { yearsWithMHPCO: 2 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'amulet', material: 'gold', enchantment: 2, cursed: false }],
          },
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 2, cursed: false }],
          },
        ],
      });
      expect(result).toEqual({
        results: [{ premium: 58 }, { premium: 73 }],
      });
    });
  });

  describe('Processing claims', () => {
    it('applies 100 G deductible per damage event and tracks remaining cap (2x insurance sum)', () => {
      // Amulet insured at 600 -> cap = 1200
      // Claim 1: 200 - 100 deductible = 100 payout, remainingCap = 1100
      // Claim 2: 250 - 100 deductible = 150 payout, remainingCap = 950
      const result = executeScenario({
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
      expect(result).toEqual({
        results: [
          { premium: 58 },
          { payout: 100, remainingCap: 1100 },
          { payout: 150, remainingCap: 950 },
        ],
      });
    });

    it('caps total payout at twice the insurance sum and handles damage below deductible', () => {
      // Potion insured at 400 -> cap = 800
      const result = executeScenario({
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
              cause: 'minor scratch',
              damages: [{ itemType: 'potion', amount: 80 }],
            },
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'shattered',
              damages: [{ itemType: 'potion', amount: 1000 }],
            },
          },
        ],
      });
      expect(result).toEqual({
        results: [
          { premium: 49 },
          { payout: 0, remainingCap: 800 },
          { payout: 800, remainingCap: 0 },
        ],
      });
    });

    it('reimburses items with enchantment >= 8 at 50%, unless made of dragon material', () => {
      // Staff (800, enchantment 8, wood) + Sword (1000, enchantment 9, dragonbone) -> sum 1800, cap 3600
      // Damage: staff 500 -> 50% = 250; sword 400 -> 100% (dragon) = 400. Total covered = 650.
      // Minus 100 deductible = 550 payout.
      const result = executeScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'staff', material: 'oak', enchantment: 8, cursed: false },
              { type: 'sword', material: 'dragon', enchantment: 9, cursed: false },
            ],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'duel',
              damages: [
                { itemType: 'staff', amount: 500 },
                { itemType: 'sword', amount: 400 },
              ],
            },
          },
        ],
      });
      expect(result.results[1]).toEqual({ payout: 550, remainingCap: 3050 });
    });

    it('rounds fractional claim payouts down in MHPCO favor and throws on invalid policy', () => {
      const jsonInput = JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'staff', material: 'oak', enchantment: 8, cursed: false }],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'lightning',
              damages: [{ itemType: 'staff', amount: 301 }], // 50% = 150.5, - 100 = 50.5 -> floor 50
            },
          },
        ],
      });
      const output = JSON.parse(runCli(jsonInput));
      expect(output.results[1]).toEqual({ payout: 50, remainingCap: 1550 });

      expect(() =>
        executeScenario({
          customer: { yearsWithMHPCO: 0 },
          steps: [
            {
              op: 'claim',
              policy: 99,
              incident: { cause: 'loss', damages: [] },
            },
          ],
        }),
      ).toThrow('Invalid policy reference: 99');
    });
  });
});
