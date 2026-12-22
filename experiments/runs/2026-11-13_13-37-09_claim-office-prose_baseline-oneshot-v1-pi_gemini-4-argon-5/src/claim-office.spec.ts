import { describe, expect, it } from 'vitest';
import { executeScenario } from './claim-office.js';
import { runCli } from './cli.js';
import { ScenarioInput } from './types.js';

describe('MHPCO Claim Office', () => {
  describe('Quoting a premium', () => {
    it('calculates base premium with first contract surcharge and processing fee for main items', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      };

      // Base: 100, first contract +10% => 110, +5 fee => 115
      expect(executeScenario(scenario)).toEqual({
        results: [{ premium: 115 }],
      });
    });

    it('calculates base premiums for amulet, staff, potion, and single components', () => {
      const scenario: ScenarioInput = {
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
      };

      // Base: 60 + 80 + 40 + 25 + 25 = 230
      // First contract +10% => 253, +5 fee => 258
      expect(executeScenario(scenario)).toEqual({
        results: [{ premium: 258 }],
      });
    });

    it('applies special bundle base premium of 60 G for 3 alike components', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune' },
              { type: 'rune' },
              { type: 'rune' },
              { type: 'rune' },
              { type: 'moonstone' },
              { type: 'moonstone' },
            ],
          },
        ],
      };

      // 4 runes => 1 bundle (60) + 1 single (25) = 85
      // 2 moonstones => 2 * 25 = 50
      // Total base = 135; +10% first insurance = 148.5 -> ceil 149 + 5 fee = 154
      expect(executeScenario(scenario)).toEqual({
        results: [{ premium: 154 }],
      });
    });

    it('applies cursed (+50%) and high enchantment (+30% for level >= 5) risk surcharges', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'sword', enchantment: 5, cursed: false }, // 100 * 1.3 = 130
              { type: 'amulet', enchantment: 4, cursed: true }, // 60 * 1.5 = 90
              { type: 'staff', enchantment: 7, cursed: true },  // 80 * 1.8 = 144
            ],
          },
        ],
      };

      // Subtotal = 130 + 90 + 144 = 364
      // +10% first insurance = 400.4 -> ceil 401 + 5 = 406
      expect(executeScenario(scenario)).toEqual({
        results: [{ premium: 406 }],
      });
    });

    it('applies loyalty discount (20% for >= 2 years) and subsequent contract discount (15%)', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 2 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', enchantment: 1, cursed: false }],
          },
          {
            op: 'quote',
            items: [{ type: 'sword', enchantment: 1, cursed: false }],
          },
        ],
      };

      // Quote 1: 100 * 0.8 (loyalty) * 1.1 (first contract) = 88 + 5 = 93
      // Quote 2: 100 * 0.8 (loyalty) * 0.85 (subsequent contract) = 68 + 5 = 73
      expect(executeScenario(scenario)).toEqual({
        results: [{ premium: 93 }, { premium: 73 }],
      });
    });
  });

  describe('Processing claims', () => {
    it('processes sequential claims with 100 G deductible and tracks remaining cap (2x insurance sum)', () => {
      const scenario: ScenarioInput = {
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
      };

      // Amulet insured value = 600, initial cap = 1200
      // Quote: 60 * 0.8 * 1.1 = 52.8 -> 53 + 5 = 58
      // Claim 1: 200 - 100 deductible = 100 payout, remainingCap = 1100
      // Claim 2: 250 - 100 deductible = 150 payout, remainingCap = 950
      expect(executeScenario(scenario)).toEqual({
        results: [
          { premium: 58 },
          { payout: 100, remainingCap: 1100 },
          { payout: 150, remainingCap: 950 },
        ],
      });
    });

    it('reimburses items with enchantment >= 8 at 50% unless made of dragon material (100%)', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'sword', material: 'steel', enchantment: 8, cursed: false },
              { type: 'staff', material: 'dragonbone', enchantment: 9, cursed: false },
            ],
          },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'duel',
              damages: [
                { itemType: 'sword', amount: 500 }, // 50% => 250
                { itemType: 'staff', amount: 300 }, // dragon => 100% => 300
              ],
            },
          },
        ],
      };

      // Insurance sum: 1000 + 800 = 1800 => cap 3600
      // Covered damage: 250 + 300 = 550; - 100 deductible = 450 payout
      const output = executeScenario(scenario);
      expect(output.results[1]).toEqual({
        payout: 450,
        remainingCap: 3150,
      });
    });

    it('caps payout at remainingCap and returns 0 when damage is below deductible', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'potion', material: 'glass', enchantment: 0, cursed: false }],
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
              cause: 'total shatter',
              damages: [{ itemType: 'potion', amount: 1000 }],
            },
          },
        ],
      };

      // Potion value = 400 => cap = 800
      // Claim 1: 80 - 100 => 0 payout, cap 800
      // Claim 2: 1000 - 100 = 900, capped at 800 => 800 payout, cap 0
      const output = executeScenario(scenario);
      expect(output.results[1]).toEqual({ payout: 0, remainingCap: 800 });
      expect(output.results[2]).toEqual({ payout: 800, remainingCap: 0 });
    });
  });

  describe('CLI runner', () => {
    it('parses JSON input and produces serialized JSON output', () => {
      const raw = JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      });

      expect(JSON.parse(runCli(raw))).toEqual({
        results: [{ premium: 115 }],
      });
    });
  });
});
