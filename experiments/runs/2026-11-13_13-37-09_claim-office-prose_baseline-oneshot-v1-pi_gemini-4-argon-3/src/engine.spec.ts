import { describe, expect, it } from 'vitest';
import { executeFromStream, runCli } from './cli.js';
import { processScenario } from './engine.js';
import type { ScenarioInput } from './types.js';

describe('MHPCO Claim Office', () => {
  describe('Quoting premiums', () => {
    it('calculates base premium for a single sword for a new customer (first contract)', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      };

      const output = processScenario(scenario);
      // Base: 100, first contract +10% => 110, +5 fee => 115
      expect(output.results).toEqual([{ premium: 115 }]);
    });

    it('calculates base premiums for amulet, staff, potion, rune, and moonstone', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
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
      // First contract +10% => 253, + 5 fee => 258
      const output = processScenario(scenario);
      expect(output.results).toEqual([{ premium: 258 }]);
    });

    it('applies special bundle pricing of 60 G for 3 alike components', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
            ],
          },
        ],
      };

      // 3 runes = 60, + 1 rune = 25 => 85
      // First contract +10% => 93.5, + 5 fee => 98.5 -> ceil to 99
      const output = processScenario(scenario);
      expect(output.results).toEqual([{ premium: 99 }]);
    });

    it('does not bundle different component types together', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'rune', material: 'stone', enchantment: 1, cursed: false },
              { type: 'moonstone', material: 'crystal', enchantment: 1, cursed: false },
            ],
          },
        ],
      };

      // 25 * 3 = 75, * 1.1 = 82.5 + 5 = 87.5 -> ceil 88
      const output = processScenario(scenario);
      expect(output.results).toEqual([{ premium: 88 }]);
    });

    it('applies cursed (+50%) and high enchantment (>=5, +30%) surcharges', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [
              { type: 'sword', material: 'iron', enchantment: 5, cursed: true },
            ],
          },
        ],
      };

      // Base 100 * (1 + 0.5 + 0.3 = 1.8) = 180
      // First contract * 1.1 = 198 + 5 = 203
      const output = processScenario(scenario);
      expect(output.results).toEqual([{ premium: 203 }]);
    });

    it('applies loyalty discount (years >= 2, -20%) and subsequent contract discount (-15%)', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 2 },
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
      };

      // Step 0: loyalty (-20%) + first contract (+10%) => 0.9 * 100 + 5 = 95
      // Step 1: loyalty (-20%) + subsequent (-15%) => 0.65 * 100 + 5 = 70
      const output = processScenario(scenario);
      expect(output.results).toEqual([{ premium: 95 }, { premium: 70 }]);
    });

    it('handles empty item list', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [] }],
      };
      expect(processScenario(scenario).results).toEqual([{ premium: 5 }]);
    });

    it('throws on unknown item type', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'unknown' }] }],
      };
      expect(() => processScenario(scenario)).toThrow('Unknown item type');
    });
  });

  describe('Processing claims', () => {
    it('processes sequential claims with deductible and remaining cap', () => {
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

      // Amulet value = 600, initial cap = 1200
      // Claim 1: 200 - 100 = 100, remainingCap = 1100
      // Claim 2: 250 - 100 = 150, remainingCap = 950
      const output = processScenario(scenario);
      expect(output.results).toEqual([
        { premium: 59 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ]);
    });

    it('reimburses 50% for items with enchantment >= 8 unless made of dragon material', () => {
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
                { itemType: 'sword', amount: 400 },
                { itemType: 'staff', amount: 300 },
              ],
            },
          },
        ],
      };

      // Sword (ench 8, steel): 400 * 0.5 = 200
      // Staff (ench 9, dragonbone): 300 * 1.0 = 300
      // Total reimbursable = 500, minus 100 deductible = 400
      // Initial cap: (1000 + 800) * 2 = 3600 -> remaining 3200
      const output = processScenario(scenario);
      expect(output.results[1]).toEqual({ payout: 400, remainingCap: 3200 });
    });

    it('caps total payout at twice the insurance sum and does not go below 0 for small claims', () => {
      const scenario: ScenarioInput = {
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
              cause: 'total destruction',
              damages: [{ itemType: 'potion', amount: 1200 }],
            },
          },
        ],
      };

      // Potion value = 400, cap = 800
      // Claim 1: 80 - 100 -> 0 payout, cap 800
      // Claim 2: 1200 - 100 = 1100 -> capped at 800, remainingCap 0
      const output = processScenario(scenario);
      expect(output.results[1]).toEqual({ payout: 0, remainingCap: 800 });
      expect(output.results[2]).toEqual({ payout: 800, remainingCap: 0 });
    });

    it('throws when referencing a non-existent policy', () => {
      const scenario: ScenarioInput = {
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'claim',
            policy: 99,
            incident: { cause: 'theft', damages: [] },
          },
        ],
      };
      expect(() => processScenario(scenario)).toThrow('No policy found');
    });
  });

  describe('CLI runner', () => {
    it('parses JSON input and produces JSON output', () => {
      const input = JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          {
            op: 'quote',
            items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
          },
        ],
      });
      const output = JSON.parse(runCli(input));
      expect(output).toEqual({ results: [{ premium: 115 }] });
    });

    it('reads from stream and writes to stdout', () => {
      const listeners: Record<string, ((chunk?: string) => void)[]> = {};
      const fakeStdin = {
        setEncoding: () => {},
        on: (event: string, listener: (chunk?: string) => void) => {
          listeners[event] = listeners[event] ?? [];
          listeners[event].push(listener);
        },
      };
      let written = '';
      const fakeStdout = {
        write: (data: string) => {
          written += data;
        },
      };

      executeFromStream(fakeStdin, fakeStdout);
      const payload = JSON.stringify({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'amulet' }] }],
      });
      for (const fn of listeners.data ?? []) {
        fn(payload);
        fn(undefined);
      }
      for (const fn of listeners.end ?? []) {
        fn();
      }

      expect(JSON.parse(written.trim())).toEqual({ results: [{ premium: 71 }] });
    });
  });
});
