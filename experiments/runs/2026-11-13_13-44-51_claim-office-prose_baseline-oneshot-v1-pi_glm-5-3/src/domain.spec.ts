import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { processScenario, type Scenario } from './domain.js';

function run(input: object): { results: any[] } {
  return processScenario(input as Scenario);
}

function cliRun(input: object): { results: any[] } {
  const out = execFileSync('tsx', [join(import.meta.dirname, 'cli.ts')], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  return JSON.parse(out);
}

const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };

describe('MHPCO claim office', () => {
  describe('quote: base prices', () => {
    it('charges the base premium for a sword', () => {
      // 100 base, first insurance +10%, +5 fee; ceil(110)+5 = 115
      const r = run({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [sword] }] });
      expect(r.results).toEqual([{ premium: 115 }]);
    });

    it('charges the base premium for amulet, staff and potion', () => {
      // amulet (first quote, +10%): ceil(60*1.1)+5 = 71;
      // staff and potion are later contracts (-15%): ceil(80*0.85)+5 = 73, ceil(40*0.85)+5 = 39
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [
          { op: 'quote', items: [{ type: 'amulet', enchantment: 0, cursed: false }] },
          { op: 'quote', items: [{ type: 'staff', enchantment: 0, cursed: false }] },
          { op: 'quote', items: [{ type: 'potion', enchantment: 0, cursed: false }] },
        ],
      });
      expect(r.results).toEqual([{ premium: 71 }, { premium: 73 }, { premium: 39 }]);
    });

    it('charges 25 G per single component', () => {
      // ceil(25*1.1)+5 = 33
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'rune' }] }],
      });
      expect(r.results).toEqual([{ premium: 33 }]);
    });

    it('charges 60 G for a building block of 3 alike components', () => {
      // ceil(60*1.1)+5 = 71
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
      });
      expect(r.results).toEqual([{ premium: 71 }]);
    });

    it('charges blocks plus single components for mixed counts', () => {
      // 4 runes: one block (60) + one single (25) = 85 base; ceil(85*1.1)+5 = ceil(93.5)+5 = 99
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }] }],
      });
      expect(r.results).toEqual([{ premium: 99 }]);
    });

    it('does not group 2 alike components into a block', () => {
      // 2 runes: 25+25=50 base; ceil(55)+5 = 60
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }] }],
      });
      expect(r.results).toEqual([{ premium: 60 }]);
    });

    it('sums base premiums of multiple different items', () => {
      // 100 + 60 = 160 base; ceil(176)+5 = 181
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [sword, { type: 'amulet', enchantment: 0, cursed: false }] }],
      });
      expect(r.results).toEqual([{ premium: 181 }]);
    });
  });

  describe('quote: surcharges', () => {
    it('adds a 50% surcharge for cursed items', () => {
      // 100 * 1.5 = 150; first insurance: ceil(165)+5 = 170
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true }] }],
      });
      expect(r.results).toEqual([{ premium: 170 }]);
    });

    it('adds a 30% surcharge for highly enchanted items (level >= 5)', () => {
      // 100 * 1.3 = 130; ceil(143)+5 = 148
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 5 }] }],
      });
      expect(r.results).toEqual([{ premium: 148 }]);
    });

    it('does not surcharge enchantment level 4', () => {
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 4 }] }],
      });
      expect(r.results).toEqual([{ premium: 115 }]);
    });

    it('adds cursed and highly enchanted surcharges together', () => {
      // 100 * (1 + 0.5 + 0.3) = 180; first insurance: ceil(198)+5 = 203
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 6, cursed: true }] }],
      });
      expect(r.results).toEqual([{ premium: 203 }]);
    });
  });

  describe('quote: customer modifiers', () => {
    it('applies the 20% loyalty discount for >= 2 years', () => {
      // 100 * 0.8 = 80; first insurance: ceil(88)+5 = 93
      const r = run({
        customer: { yearsWithMHPCO: 2 },
        steps: [{ op: 'quote', items: [sword] }],
      });
      expect(r.results).toEqual([{ premium: 93 }]);
    });

    it('applies no loyalty discount for 1 year', () => {
      const r = run({
        customer: { yearsWithMHPCO: 1 },
        steps: [{ op: 'quote', items: [sword] }],
      });
      expect(r.results).toEqual([{ premium: 115 }]);
    });

    it('applies the 10% first-insurance surcharge only to the first quote', () => {
      // first: ceil(110)+5 = 115; second: ceil(100*0.85)+5 = 90
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [sword] }, { op: 'quote', items: [sword] }],
      });
      expect(r.results).toEqual([{ premium: 115 }, { premium: 90 }]);
    });

    it('applies the 15% repeat-contract discount together with loyalty', () => {
      // 100 * 0.8 * 0.85 = 68; ceil(68)+5 = 73
      const r = run({
        customer: { yearsWithMHPCO: 3 },
        steps: [{ op: 'quote', items: [sword] }, { op: 'quote', items: [sword] }],
      });
      expect(r.results[1]).toEqual({ premium: 73 });
    });

    it('always adds the 5 G processing fee', () => {
      // An empty list still incurs the fee: ceil(0)+5 = 5
      const r = run({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [] }],
      });
      expect(r.results).toEqual([{ premium: 5 }]);
    });

    it('rounds in the MHPCO favor (up) on premiums', () => {
      // 100 * 0.8 * 1.1 = 88.00000000000001 in FP; must be 88, not 89
      const r = run({
        customer: { yearsWithMHPCO: 2 },
        steps: [{ op: 'quote', items: [sword] }],
      });
      expect(r.results[0].premium).toBe(93);
    });
  });

  describe('claim: deductible and cap', () => {
    const scenarioBase = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2 }] },
      ],
    } as const;

    it('subtracts the 100 G deductible per damage event', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
        ],
      });
      // insurance sum 600, cap 1200; 200 - 100 = 100
      expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    });

    it('applies the deductible once per event, not per damage line', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 150 }, { itemType: 'amulet', amount: 150 }] },
          },
        ],
      });
      // 300 - 100 = 200
      expect(r.results[1]).toEqual({ payout: 200, remainingCap: 1000 });
    });

    it('pays nothing when damage is below the deductible', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 100 }] } },
        ],
      });
      expect(r.results[1]).toEqual({ payout: 0, remainingCap: 1200 });
    });

    it('tracks remaining cap across successive claims', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 700 }] } },
          { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
        ],
      });
      // claim 1: 700-100 = 600, cap left 600; claim 2: 250-100 = 150, cap left 450
      expect(r.results[1]).toEqual({ payout: 600, remainingCap: 600 });
      expect(r.results[2]).toEqual({ payout: 150, remainingCap: 450 });
    });

    it('caps the payout at twice the insurance sum', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          { op: 'claim', policy: 0, incident: { cause: 'dragon', damages: [{ itemType: 'amulet', amount: 5000 }] } },
        ],
      });
      // 5000 - 100 = 4900 -> capped at 1200
      expect(r.results[1]).toEqual({ payout: 1200, remainingCap: 0 });
    });

    it('pays nothing once the cap is exhausted', () => {
      const r = run({
        ...scenarioBase,
        steps: [
          ...scenarioBase.steps,
          { op: 'claim', policy: 0, incident: { cause: 'dragon', damages: [{ itemType: 'amulet', amount: 5000 }] } },
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 500 }] } },
        ],
      });
      expect(r.results[2]).toEqual({ payout: 0, remainingCap: 0 });
    });
  });

  describe('claim: enchantment and dragon material', () => {
    it('reimburses enchantment >= 8 at 50%', () => {
      const r = run({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: 'quote', items: [{ type: 'staff', material: 'wood', enchantment: 8 }] },
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'staff', amount: 400 }] } },
        ],
      });
      // 400 * 0.5 = 200; 200 - 100 = 100
      expect(r.results[1]).toEqual({ payout: 100, remainingCap: 1500 });
    });

    it('reimburses enchantment 7 fully', () => {
      const r = run({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: 'quote', items: [{ type: 'staff', material: 'wood', enchantment: 7 }] },
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'staff', amount: 400 }] } },
        ],
      });
      // 400 - 100 = 300
      expect(r.results[1]).toEqual({ payout: 300, remainingCap: 1300 });
    });

    it('fully reimburses dragon material even at high enchantment', () => {
      const r = run({
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: 'quote', items: [{ type: 'sword', material: 'dragon', enchantment: 9 }] },
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 400 }] } },
        ],
      });
      // dragon overrides the enchantment reduction: 400 - 100 = 300
      expect(r.results[1]).toEqual({ payout: 300, remainingCap: 1700 });
    });
  });

  describe('CLI', () => {
    it('reads a scenario from stdin and writes results to stdout', () => {
      const input = {
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: 'quote', items: [sword] }],
      };
      expect(cliRun(input)).toEqual({ results: [{ premium: 115 }] });
    });

    it('handles a multi-step scenario with two policies', () => {
      const input = {
        customer: { yearsWithMHPCO: 5 },
        steps: [
          { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
          { op: 'quote', items: [{ type: 'potion', enchantment: 0 }] },
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
          { op: 'claim', policy: 1, incident: { cause: 'theft', damages: [{ itemType: 'potion', amount: 90 }] } },
        ],
      };
      const out = cliRun(input);
      expect(out.results).toHaveLength(4);
      expect(out.results[2]).toEqual({ payout: 100, remainingCap: 1100 });
      expect(out.results[3]).toEqual({ payout: 0, remainingCap: 800 });
    });
  });
});
