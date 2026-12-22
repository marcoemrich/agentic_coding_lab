import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { processScenario, type Item, type Scenario, type Damage } from './office.js';

function cli(scenario: Scenario) {
  return spawnSync('./claim-office', [], { input: JSON.stringify(scenario), encoding: 'utf8' });
}

function expectCliRejection(scenario: Scenario): void {
  const result = cli(scenario);
  expect(result.status).not.toBe(0);
  expect(result.stderr).toMatch(/error/i);
  expect(result.stdout).toBe('');
}

function premium(items: Item[], yearsWithMHPCO = 0): number | undefined {
  return processScenario({ customer: { yearsWithMHPCO }, steps: [{ op: 'quote', items }] }).results[0].premium;
}

function claimScenario(items: Item[], events: Damage[][]): Scenario {
  return { customer: { yearsWithMHPCO: 0 }, steps: [
    { op: 'quote', items },
    ...events.map(damages => ({ op: 'claim' as const, policy: 0, incident: { cause: 'dragon attack', damages } })),
  ] };
}

function claims(items: Item[], events: Damage[][]) {
  return processScenario(claimScenario(items, events)).results.slice(1);
}

describe('Claim office', () => {
  it('empty items cost 5 G', () => {
    expect(premium([])).toBe(5);
  });
  it('plain sword first insurance costs 115 G', () => {
    expect(premium([{ type: 'sword' }])).toBe(115);
  });
  it('plain amulet first insurance costs 71 G', () => {
    expect(premium([{ type: 'amulet' }])).toBe(71);
  });
  it('plain staff first insurance costs 93 G', () => {
    expect(premium([{ type: 'staff' }])).toBe(93);
  });
  it('plain potion first insurance costs 49 G', () => {
    expect(premium([{ type: 'potion' }])).toBe(49);
  });
  it('2 runes have base 50 G and premium 60 G', () => {
    expect(premium([{ type: 'rune' }, { type: 'rune' }])).toBe(60);
  });
  it('exactly 3 runes have base 60 G and premium 71 G', () => {
    expect(premium(Array.from({ length: 3 }, () => ({ type: 'rune' })))).toBe(71);
  });
  it('cursed newcomer sword costs 165 G', () => {
    expect(premium([{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }])).toBe(165);
  });
  it('enchantment 5 sword costs 145 G', () => {
    expect(premium([{ type: 'sword', enchantment: 5 }])).toBe(145);
  });
  it('exactly 2 customer years discounts sword to 95 G', () => {
    expect(premium([{ type: 'sword' }], 2)).toBe(95);
  });
  it('second quote sword costs 100 G', () => {
    expect(processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'quote', items: [{ type: 'sword' }] },
    ] }).results).toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it('regular steel enchantment 3 sword damage 500 pays 400, remaining 1600', () => {
    expect(claims([{ type: 'sword', material: 'steel', enchantment: 3 }], [
      [{ itemType: 'sword', amount: 500 }],
    ])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it('dragon enchantment 8 damage 1000 pays 400, remaining 1600', () => {
    expect(claims([{ type: 'sword', material: 'dragon', enchantment: 8 }], [
      [{ itemType: 'sword', amount: 1000 }],
    ])).toEqual([{ payout: 400, remainingCap: 1600 }]);
  });
  it('successive sword claims 1500 pay 1400 then 600, remaining 0', () => {
    expect(claims([{ type: 'sword' }], [
      [{ itemType: 'sword', amount: 1500 }], [{ itemType: 'sword', amount: 1500 }],
    ])).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it('payout 350.5 rounds down to 350', () => {
    expect(claims([{ type: 'sword', enchantment: 9 }], [[{ itemType: 'sword', amount: 901 }]]))
      .toEqual([{ payout: 350, remainingCap: 1650 }]);
  });
  it('unknown quote type rejects with an error (chosen internal throw contract)', () => {
    expect(() => premium([{ type: 'broomstick' }])).toThrow();
  });
  it('uninsured amulet damage rejects with an error (chosen internal throw contract)', () => {
    expect(() => claims([{ type: 'sword' }], [[{ itemType: 'amulet', amount: 200 }]])).toThrow();
  });
  it('two sword damages with one insured rejects the whole claim', () => {
    expect(() => claims([{ type: 'sword' }], [[
      { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
    ]])).toThrow();
  });
  it('negative damage -200 rejects with an error (chosen internal throw contract)', () => {
    expect(() => claims([{ type: 'sword' }], [[{ itemType: 'sword', amount: -200 }]])).toThrow();
  });
  it('CLI schema example returns premium 59, payout 100 and remainingCap 1100', () => {
    const scenario = claimScenario([{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }], [
      [{ itemType: 'amulet', amount: 200 }],
    ]);
    scenario.customer.yearsWithMHPCO = 5;
    scenario.steps[1] = { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } };
    const result = cli(scenario);
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  describe('validation', () => {
    it('CLI unknown quote exits nonzero, stderr error and empty stdout', () => {
      expectCliRejection({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{ type: 'broomstick' }] }] });
    });
    it('fractional premium adjustments stay unrounded: two cursed runes cost 85', () => {
      expect(premium([{ type: 'rune', cursed: true }, { type: 'rune', cursed: true }])).toBe(85);
    });
    it('4 runes have base 100 and premium 115, no block', () => {
      expect(premium(Array.from({ length: 4 }, () => ({ type: 'rune' })))).toBe(115);
    });
    it('7 runes have base 175 and premium 198, rounded up from 197.5', () => {
      expect(premium(Array.from({ length: 7 }, () => ({ type: 'rune' })))).toBe(198);
    });
    it('2 runes and 1 moonstone have base 75 and premium 88', () => {
      expect(premium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(88);
    });
    it('3 runes and 3 moonstones have base 120 and premium 137', () => {
      expect(premium(['rune', 'moonstone'].flatMap(type => Array.from({ length: 3 }, () => ({ type }))))).toBe(137);
    });
    it('3 moonstones have insurance sum 750, cap 1500', () => {
      expect(claims(Array.from({ length: 3 }, () => ({ type: 'moonstone' })), [[]]))
        .toEqual([{ payout: 0, remainingCap: 1500 }]);
    });
    it('cursed sword and plain amulet cost 231, curse only adds 50', () => {
      expect(premium([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231);
    });
    it('cursed enchantment 5 sword costs 195, additive surcharges', () => {
      expect(premium([{ type: 'sword', cursed: true, enchantment: 5 }])).toBe(195);
    });
    it('enchantment 4 sword costs 115 without high surcharge', () => {
      expect(premium([{ type: 'sword', enchantment: 4 }])).toBe(115);
    });
    it('cursed enchantment 4 sword costs 165', () => {
      expect(premium([{ type: 'sword', cursed: true, enchantment: 4 }])).toBe(165);
    });
    it('1 customer year does not discount: sword 115', () => {
      expect(premium([{ type: 'sword' }], 1)).toBe(115);
    });
    it('second quote for loyal customer cursed enchantment 7 sword costs 160', () => {
      expect(processScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
        { op: 'quote', items: [{ type: 'potion' }] },
        { op: 'quote', items: [{ type: 'sword', material: 'steel', cursed: true, enchantment: 7 }] },
      ] }).results).toEqual([{ premium: 41 }, { premium: 160 }]);
    });
    it('dragon attack sword 500 and amulet 300 pays 600, remaining 2600', () => {
      expect(claims([{ type: 'sword' }, { type: 'amulet' }], [[
        { itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 },
      ]])).toEqual([{ payout: 600, remainingCap: 2600 }]);
    });
    it('rune damage 200 pays 100, remaining 400', () => {
      expect(claims([{ type: 'rune' }], [[{ itemType: 'rune', amount: 200 }]]))
        .toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it('dragon enchantment 9 damage 1000 pays 400', () => {
      expect(claims([{ type: 'sword', material: 'dragon', enchantment: 9 }], [[{ itemType: 'sword', amount: 1000 }]]))
        .toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it('dragon enchantment 5 damage 800 pays 700', () => {
      expect(claims([{ type: 'sword', material: 'dragon', enchantment: 5 }], [[{ itemType: 'sword', amount: 800 }]]))
        .toEqual([{ payout: 700, remainingCap: 1300 }]);
    });
    it('steel enchantment 9 damage 1000 pays 400', () => {
      expect(claims([{ type: 'sword', material: 'steel', enchantment: 9 }], [[{ itemType: 'sword', amount: 1000 }]]))
        .toEqual([{ payout: 400, remainingCap: 1600 }]);
    });
    it('two swords insurance sum 2000, cap 4000', () => {
      expect(claims([{ type: 'sword' }, { type: 'sword' }], [[]]))
        .toEqual([{ payout: 0, remainingCap: 4000 }]);
    });
    it('two swords damages 500 and 300 pay 600, remaining 3400', () => {
      expect(claims([{ type: 'sword' }, { type: 'sword' }], [[
        { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
      ]])).toEqual([{ payout: 600, remainingCap: 3400 }]);
    });
    it('sword and amulet insurance sum 1600, cap 3200', () => {
      expect(claims([{ type: 'sword' }, { type: 'amulet' }], [[]]))
        .toEqual([{ payout: 0, remainingCap: 3200 }]);
    });
    it('cursed sword premium 165 still has cap 2000', () => {
      expect(processScenario(claimScenario([{ type: 'sword', cursed: true }], [[]])).results)
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('sword and 3 runes insurance sum 1750, cap 3500', () => {
      const items = [{ type: 'sword' }, ...Array.from({ length: 3 }, () => ({ type: 'rune' }))];
      expect(processScenario(claimScenario(items, [[]])).results)
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it('staff insurance sum 800, cap 1600', () => {
      expect(claims([{ type: 'staff' }], [[]])).toEqual([{ payout: 0, remainingCap: 1600 }]);
    });
    it('potion insurance sum 400, cap 800', () => {
      expect(claims([{ type: 'potion' }], [[]])).toEqual([{ payout: 0, remainingCap: 800 }]);
    });
    it('moonstone damage 200 pays 100, remaining 400', () => {
      expect(claims([{ type: 'moonstone' }], [[{ itemType: 'moonstone', amount: 200 }]]))
        .toEqual([{ payout: 100, remainingCap: 400 }]);
    });
    it('fractional reimbursements sum before final rounding: two 901 damages pay 701', () => {
      expect(claims([{ type: 'sword', enchantment: 9 }, { type: 'sword', enchantment: 9 }], [[
        { itemType: 'sword', amount: 901 }, { itemType: 'sword', amount: 901 },
      ]])).toEqual([{ payout: 701, remainingCap: 3299 }]);
    });
    it('damage below deductible pays 0 and preserves cap', () => {
      expect(claims([{ type: 'sword' }], [[{ itemType: 'sword', amount: 50 }]]))
        .toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it('exhausted cap pays 0 on subsequent claim', () => {
      expect(claims([{ type: 'sword' }], Array.from({ length: 3 }, () => [{ itemType: 'sword', amount: 1500 }])))
        .toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 }]);
    });
    it('policy references use step indexes rather than quote indexes', () => {
      const scenario = claimScenario([{ type: 'sword' }], [[{ itemType: 'sword', amount: 500 }]]);
      scenario.steps.push({ op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 2, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] } });
      expect(processScenario(scenario).results).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 },
        { premium: 100 }, { payout: 400, remainingCap: 1600 },
      ]);
    });
    it('independent policies maintain independent remaining caps', () => {
      expect(processScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
        { op: 'claim', policy: 1, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
      ] }).results.slice(2)).toEqual([{ payout: 1400, remainingCap: 600 }, { payout: 1400, remainingCap: 600 }]);
    });
    it('unknown damage type rejects', () => {
      expect(() => claims([{ type: 'sword' }], [[{ itemType: 'broomstick', amount: 200 }]])).toThrow();
    });
    it('CLI uninsured item exits nonzero and writes stderr', () => {
      expectCliRejection(claimScenario([{ type: 'sword' }], [[{ itemType: 'amulet', amount: 200 }]]));
    });
    it('CLI unknown damage type exits nonzero and writes stderr', () => {
      expectCliRejection(claimScenario([{ type: 'sword' }], [[{ itemType: 'broomstick', amount: 200 }]]));
    });
    it('CLI excess duplicate damages exits nonzero without results', () => {
      expectCliRejection(claimScenario([{ type: 'sword' }], [[
        { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
      ]]));
    });
    it('CLI negative damage exits nonzero and writes stderr', () => {
      expectCliRejection(claimScenario([{ type: 'sword' }], [[{ itemType: 'sword', amount: -200 }]]));
    });
  });
});
