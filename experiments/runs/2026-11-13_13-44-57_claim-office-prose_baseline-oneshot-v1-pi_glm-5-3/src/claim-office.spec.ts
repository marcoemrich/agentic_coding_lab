import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createPolicy, isDragonMaterial, processClaim } from './claims.js';
import { basePremium, insuranceSum, quotePremium, roundUpInFavor } from './pricing.js';
import { runScenario } from './engine.js';
import type { QuoteItem, Scenario } from './types.js';

function runCli(scenario: unknown): { results: unknown[] } {
  const out = spawnSync('pnpm', ['tsx', 'src/cli.ts'], {
    input: JSON.stringify(scenario),
    encoding: 'utf-8',
  });
  if (out.stderr) throw new Error(out.stderr);
  return JSON.parse(out.stdout);
}

const customer = (yearsWithMHPCO: number) => ({ yearsWithMHPCO });

describe('pricing', () => {
  it('computes the insurance sum per item type', () => {
    expect(insuranceSum([{ type: 'sword' }])).toBe(1000);
    expect(insuranceSum([{ type: 'amulet' }])).toBe(600);
    expect(insuranceSum([{ type: 'staff' }])).toBe(800);
    expect(insuranceSum([{ type: 'potion' }])).toBe(400);
    expect(insuranceSum([{ type: 'rune' }])).toBe(250);
    expect(insuranceSum([{ type: 'moonstone' }])).toBe(250);
  });

  it('sums over several items', () => {
    const items: QuoteItem[] = [
      { type: 'sword' },
      { type: 'amulet' },
      { type: 'staff' },
      { type: 'potion' },
      { type: 'rune' },
      { type: 'moonstone' },
    ];
    expect(insuranceSum(items)).toBe(1000 + 600 + 800 + 400 + 250 + 250);
  });

  it('uses base premiums from the price list', () => {
    expect(basePremium([{ type: 'sword' }])).toBe(100);
    expect(basePremium([{ type: 'amulet' }])).toBe(60);
    expect(basePremium([{ type: 'staff' }])).toBe(80);
    expect(basePremium([{ type: 'potion' }])).toBe(40);
    expect(basePremium([{ type: 'rune' }])).toBe(25);
    expect(basePremium([{ type: 'moonstone' }])).toBe(25);
  });

  it('charges a block of 3 alike components 60 G instead of 75 G', () => {
    expect(basePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(60);
    expect(basePremium([{ type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' }])).toBe(60);
  });

  it('splits mixed component counts into blocks and singles', () => {
    // 4 runes = 1 block (60) + 1 single (25)
    expect(basePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(85);
    // blocks only apply to alike components: 2 runes + 2 moonstones = 4 * 25
    expect(
      basePremium([
        { type: 'rune' },
        { type: 'rune' },
        { type: 'moonstone' },
        { type: 'moonstone' },
      ]),
    ).toBe(100);
  });

  it('rounds up in the office\'s favor', () => {
    expect(roundUpInFavor(10)).toBe(10);
    expect(roundUpInFavor(10.0001)).toBe(11);
    expect(roundUpInFavor(9.999999999)).toBe(10);
  });
});

describe('quote premium modifiers', () => {
  const ctx = (yearsWithMHPCO: number, contractsSoFar: number) => ({
    customer: customer(yearsWithMHPCO),
    contractsSoFar,
  });

  it('charges a plain sword for a new customer', () => {
    // 100 base + 10% first insurance = 110, + 5 fee
    expect(quotePremium([{ type: 'sword' }], ctx(0, 0))).toBe(115);
  });

  it('adds a 50% surcharge for cursed items', () => {
    // base 100, cursed +50 -> 150, first insurance +10% -> 165, +5 fee
    expect(quotePremium([{ type: 'sword', cursed: true }], ctx(0, 0))).toBe(170);
  });

  it('adds a 30% surcharge for enchantment level >= 5', () => {
    // base 100, high enchantment +30 -> 130, +10% -> 143, +5 fee
    expect(quotePremium([{ type: 'sword', enchantment: 5 }], ctx(0, 0))).toBe(148);
    expect(quotePremium([{ type: 'sword', enchantment: 4 }], ctx(0, 0))).toBe(115);
  });

  it('stacks cursed and high enchantment surcharges', () => {
    // base 100, +50 +30 -> 180, +10% -> 198, +5 fee
    expect(quotePremium([{ type: 'sword', cursed: true, enchantment: 7 }], ctx(0, 0))).toBe(203);
  });

  it('gives a 20% loyalty discount for long-standing customers', () => {
    // base 100, loyalty -20% -> 80, first insurance +10% -> 88, +5 fee
    expect(quotePremium([{ type: 'sword' }], ctx(2, 0))).toBe(93);
    expect(quotePremium([{ type: 'sword' }], ctx(1, 0))).toBe(115);
  });

  it('gives a 15% discount on each contract after the first', () => {
    // base 100, repeat contract -15% -> 85, +5 fee
    expect(quotePremium([{ type: 'sword' }], ctx(0, 1))).toBe(90);
  });

  it('combines loyalty and repeat-contract discounts', () => {
    // 100 * 0.8 * 0.85 = 68, +5 fee
    expect(quotePremium([{ type: 'sword' }], ctx(3, 2))).toBe(73);
  });

  it('applies surcharges per item, not on the whole list', () => {
    // sword (plain 100) + cursed amulet (60 + 30 = 90) = 190, +10% = 209, +5
    const items: QuoteItem[] = [
      { type: 'sword' },
      { type: 'amulet', cursed: true },
    ];
    expect(quotePremium(items, ctx(0, 0))).toBe(214);
  });

  it('applies the component block rule before modifiers', () => {
    // 3 runes = 60, +10% = 66, +5 fee
    expect(quotePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }], ctx(0, 0))).toBe(71);
  });
});

describe('claims', () => {
  it('detects dragon material case-insensitively', () => {
    expect(isDragonMaterial('dragonbone')).toBe(true);
    expect(isDragonMaterial('DragonScale')).toBe(true);
    expect(isDragonMaterial('steel')).toBe(false);
    expect(isDragonMaterial(undefined)).toBe(false);
  });

  it('applies the 100 G deductible per event', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const { payout, remainingCap } = processClaim(policy, [{ itemType: 'sword', amount: 300 }]);
    expect(payout).toBe(200);
    expect(remainingCap).toBe(2 * 1000 - 200);
  });

  it('never pays out below zero because of the deductible', () => {
    const policy = createPolicy([{ type: 'potion' }]);
    const { payout, remainingCap } = processClaim(policy, [{ itemType: 'potion', amount: 50 }]);
    expect(payout).toBe(0);
    expect(remainingCap).toBe(2 * 400);
  });

  it('reimburses enchantment >= 8 items at 50%', () => {
    const policy = createPolicy([{ type: 'staff', enchantment: 8 }]);
    const { payout } = processClaim(policy, [{ itemType: 'staff', amount: 200 }]);
    // 200 * 0.5 = 100, deductible 100 -> 0
    expect(payout).toBe(0);

    const policy2 = createPolicy([{ type: 'staff', enchantment: 8 }]);
    const r2 = processClaim(policy2, [{ itemType: 'staff', amount: 400 }]);
    expect(r2.payout).toBe(100);

    const policy3 = createPolicy([{ type: 'staff', enchantment: 7 }]);
    const r3 = processClaim(policy3, [{ itemType: 'staff', amount: 400 }]);
    expect(r3.payout).toBe(300);
  });

  it('reimburses dragon material items fully', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragonbone', enchantment: 9 }]);
    const { payout } = processClaim(policy, [{ itemType: 'sword', amount: 400 }]);
    expect(payout).toBe(300);
  });

  it('applies per-damage rules across several damages in one event', () => {
    const policy = createPolicy([
      { type: 'sword', material: 'steel' },
      { type: 'amulet', material: 'dragonsilver' },
    ]);
    // sword 300 full + amulet 200 (dragon) full = 500, -100 deductible
    const { payout } = processClaim(policy, [
      { itemType: 'sword', amount: 300 },
      { itemType: 'amulet', amount: 200 },
    ]);
    expect(payout).toBe(400);
  });

  it('caps the payout at twice the insurance sum across events', () => {
    const policy = createPolicy([{ type: 'potion' }]); // sum 400, cap 800
    const first = processClaim(policy, [{ itemType: 'potion', amount: 900 }]);
    expect(first.payout).toBe(800);
    expect(first.remainingCap).toBe(0);
    const second = processClaim(policy, [{ itemType: 'potion', amount: 500 }]);
    expect(second.payout).toBe(0);
    expect(second.remainingCap).toBe(0);
  });
});

describe('engine scenarios', () => {
  it('matches schema example 1 shape', () => {
    const scenario: Scenario = {
      customer: customer(0),
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    };
    const results = runScenario(scenario);
    expect(results).toEqual([{ premium: 115 }]);
  });

  it('matches schema example 2 shape (quote then two claims)', () => {
    const scenario: Scenario = {
      customer: customer(5),
      steps: [
        {
          op: 'quote',
          items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    };
    // amulet base 60, loyalty -20% -> 48, first insurance +10% -> 52.8 -> 53, +5 = 58
    const results = runScenario(scenario);
    expect(results[0]).toEqual({ premium: 58 });
    expect(results[1]).toEqual({ payout: 100, remainingCap: 2 * 600 - 100 });
    expect(results[2]).toEqual({ payout: 150, remainingCap: 2 * 600 - 250 });
  });

  it('tracks contracts across quotes for the repeat-contract discount', () => {
    const scenario: Scenario = {
      customer: customer(0),
      steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
      ],
    };
    const results = runScenario(scenario);
    expect(results[0]).toEqual({ premium: 115 }); // 100 +10% +5
    expect(results[1]).toEqual({ premium: 90 }); // 100 -15% +5
  });

  it('keeps separate caps per policy', () => {
    const scenario: Scenario = {
      customer: customer(0),
      steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'amulet' }] },
        { op: 'claim', policy: 1, incident: { cause: 'theft', damages: [{ itemType: 'amulet', amount: 300 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'potion', amount: 200 }] } },
      ],
    };
    const results = runScenario(scenario);
    expect(results[2]).toEqual({ payout: 200, remainingCap: 2 * 600 - 200 });
    expect(results[3]).toEqual({ payout: 100, remainingCap: 2 * 400 - 100 });
  });
});

describe('CLI', () => {
  it('reads a scenario from stdin and writes results to stdout', () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
        },
      ],
    });
    expect(out).toEqual({ results: [{ premium: 115 }] });
  });

  it('handles a quote followed by two claims', () => {
    const out = runCli({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: 'quote',
          items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    });
    expect(out.results).toHaveLength(3);
    expect(out.results[0]).toEqual({ premium: 58 });
    expect(out.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    expect(out.results[2]).toEqual({ payout: 150, remainingCap: 950 });
  });
});
