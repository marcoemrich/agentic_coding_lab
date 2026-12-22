import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { runScenario } from './office.js';
import { Item, Scenario } from './types.js';
import { itemsPremium, quotePremium } from './quote.js';
import { Policy } from './claim.js';

const sword: Item = { type: 'sword', material: 'steel', enchantment: 3, cursed: false };
const newbie = { yearsWithMHPCO: 0 };
const regular = { yearsWithMHPCO: 1 };
const loyal = { yearsWithMHPCO: 5 };

describe('itemsPremium', () => {
  it('uses the price list for main items', () => {
    expect(itemsPremium([{ type: 'sword' }, { type: 'amulet' }, { type: 'staff' }, { type: 'potion' }])).toBe(280);
  });
  it('charges 25 G per component and 60 G per block of 3 alike', () => {
    expect(itemsPremium([{ type: 'rune' }])).toBe(25);
    expect(itemsPremium([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }])).toBe(60);
    expect(itemsPremium(Array(4).fill({ type: 'rune' }))).toBe(85);
    expect(itemsPremium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(75);
  });
  it('adds cursed and high enchantment surcharges', () => {
    expect(itemsPremium([{ type: 'sword', cursed: true }])).toBe(150);
    expect(itemsPremium([{ type: 'sword', enchantment: 5 }])).toBeCloseTo(130);
    expect(itemsPremium([{ type: 'sword', enchantment: 4 }])).toBe(100);
    expect(itemsPremium([{ type: 'sword', enchantment: 7, cursed: true }])).toBeCloseTo(180);
  });
  it('rejects unknown items', () => {
    expect(() => itemsPremium([{ type: 'broom' }])).toThrow();
  });
});

describe('quotePremium', () => {
  it('adds first insurance surcharge and processing fee for new customers', () => {
    expect(quotePremium([sword], { customer: newbie, previousContracts: 0 })).toBe(115);
  });
  it('applies loyalty discount', () => {
    expect(quotePremium([{ type: 'amulet' }], { customer: loyal, previousContracts: 0 })).toBe(53);
  });
  it('applies follow-up contract discount', () => {
    expect(quotePremium([sword], { customer: regular, previousContracts: 1 })).toBe(90);
  });
  it('rounds up in MHPCO favor', () => {
    // 25 * 1.1 = 27.5 -> 28
    expect(quotePremium([{ type: 'rune' }], { customer: newbie, previousContracts: 0 })).toBe(33);
  });
});

describe('Policy claims', () => {
  it('deducts 100 G per event and tracks the cap', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    expect(policy.claim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] })).toEqual({ payout: 100, remainingCap: 1100 });
  });
  it('pays nothing below the deductible', () => {
    const policy = new Policy([{ type: 'amulet' }]);
    expect(policy.claim({ cause: 'fire', damages: [{ itemType: 'amulet', amount: 50 }] })).toEqual({ payout: 0, remainingCap: 1200 });
  });
  it('reimburses 50 % for enchantment >= 8', () => {
    const policy = new Policy([{ type: 'sword', enchantment: 8 }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'sword', amount: 501 }] }).payout).toBe(150);
  });
  it('fully reimburses dragon material even when highly enchanted', () => {
    const policy = new Policy([{ type: 'sword', material: 'dragonbone', enchantment: 9 }]);
    expect(policy.claim({ cause: 'x', damages: [{ itemType: 'sword', amount: 600 }] }).payout).toBe(500);
  });
  it('caps total payout at twice the insurance sum', () => {
    const policy = new Policy([{ type: 'potion' }]);
    const damages = [{ itemType: 'potion', amount: 400 }];
    expect(policy.claim({ cause: 'a', damages })).toEqual({ payout: 300, remainingCap: 500 });
    expect(policy.claim({ cause: 'b', damages })).toEqual({ payout: 300, remainingCap: 200 });
    expect(policy.claim({ cause: 'c', damages })).toEqual({ payout: 200, remainingCap: 0 });
    expect(policy.claim({ cause: 'd', damages })).toEqual({ payout: 0, remainingCap: 0 });
  });
  it('ignores damage to uninsured items', () => {
    const policy = new Policy([{ type: 'potion' }]);
    expect(policy.claim({ cause: 'a', damages: [{ itemType: 'sword', amount: 400 }] }).payout).toBe(0);
  });
});

const example2: Scenario = {
  customer: loyal,
  steps: [
    { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
    { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
    { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
  ],
};

describe('runScenario', () => {
  it('runs schema example 2', () => {
    expect(runScenario(example2)).toEqual({
      results: [{ premium: 53 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
    });
  });
  it('discounts later contracts in the scenario', () => {
    const result = runScenario({ customer: newbie, steps: [{ op: 'quote', items: [sword] }, { op: 'quote', items: [sword] }] });
    expect(result.results).toEqual([{ premium: 115 }, { premium: 90 }]);
  });
  it('fails on claims against unknown policies', () => {
    expect(() => runScenario({ customer: newbie, steps: [{ op: 'claim', policy: 0, incident: { cause: 'x', damages: [] } }] })).toThrow();
  });
});

describe('cli', () => {
  it('reads JSON from stdin and writes JSON to stdout', () => {
    const out = execFileSync('./claim-office', { input: JSON.stringify(example2) }).toString();
    expect(JSON.parse(out).results[0]).toEqual({ premium: 53 });
  });
});
