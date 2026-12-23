import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario, type Damage, type Item, type Scenario } from './office.js';

function quote(items: Item[], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps: [{ op: 'quote', items }] }).results[0].premium;
}

function claim(items: Item[], damages: Damage[]) {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
    { op: 'quote', items }, { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages } },
  ] }).results[1];
}

function cli(scenario: Scenario) {
  return spawnSync('./claim-office', [], { input: JSON.stringify(scenario), encoding: 'utf8' });
}

describe('MHPCO', () => {
  it('empty items cost 5 G', () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [] }] }))
      .toEqual({ results: [{ premium: 5 }] });
  });
  it('catalogue quotes sword 115, amulet 71, staff 93, potion 49, rune and moonstone 33 G', () => {
    for (const [type, premium] of Object.entries({ sword: 115, amulet: 71, staff: 93, potion: 49, rune: 33, moonstone: 33 })) {
      expect(quote([{ type }])).toBe(premium);
    }
  });
  it('exactly three alike components cost base 60 G, quote 71 G', () => {
    expect(quote(Array.from({ length: 3 }, () => ({ type: 'rune' })))).toBe(71);
    expect(quote(Array.from({ length: 3 }, () => ({ type: 'moonstone' })))).toBe(71);
  });
  it('curse applies only to affected sword: sword plus amulet costs 231 G', () => {
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231);
  });
  it('enchantment 5 adds 30 percent: sword costs 145 G', () => {
    expect(quote([{ type: 'sword', enchantment: 5 }])).toBe(145);
    expect(quote([{ type: 'sword', enchantment: 5 }, { type: 'amulet' }])).toBe(211);
  });
  it('exactly two years earns loyalty: sword costs 95 G', () => {
    expect(quote([{ type: 'sword' }], 2)).toBe(95);
    expect(quote([{ type: 'sword' }], 1)).toBe(115);
  });
  it('second contract deducts 15 percent but retains first insurance: sword costs 100 G', () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'quote', items: [{ type: 'sword' }] },
    ] }).results).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
  });
  it('standard damage pays full less 100 per item: sword 400, rune 100, sword plus amulet 600 G', () => {
    expect(claim([{ type: 'sword', material: 'steel', enchantment: 3 }], [{ itemType: 'sword', amount: 500 }]).payout).toBe(400);
    expect(claim([{ type: 'rune' }], [{ itemType: 'rune', amount: 200 }]).payout).toBe(100);
    expect(claim([{ type: 'sword' }, { type: 'amulet' }], [
      { itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 },
    ]).payout).toBe(600);
  });
  it('enchantment 9 halves damage before deductible: payout 400 G', () => {
    expect(claim([{ type: 'sword', material: 'steel', enchantment: 9 }], [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
  });
  it('successive sword claims pay 1400 then 600, remaining cap 600 then zero G', () => {
    const damage = { op: 'claim' as const, policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } };
    const results = runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] }, damage, damage, damage,
    ] }).results;
    expect(results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it('excess damage multiplicity rejects the whole claim by throwing an Error', () => {
    expect(() => claim([{ type: 'sword' }], [
      { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
    ])).toThrow(Error);
  });
  it('unknown quote type rejects by throwing an Error', () => {
    expect(() => quote([{ type: 'broomstick' }])).toThrow(Error);
  });
  it('negative damage -200 rejects by throwing an Error', () => {
    expect(() => claim([{ type: 'sword' }], [{ itemType: 'sword', amount: -200 }])).toThrow(Error);
  });
  it('payout 350.5 rounds down to 350 G', () => {
    expect(claim([{ type: 'sword', enchantment: 9 }], [{ itemType: 'sword', amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('claim-office CLI reads sequential JSON and writes ordered results', () => {
    const result = cli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] } },
      { op: 'quote', items: [{ type: 'amulet' }] },
      { op: 'claim', policy: 2, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
    ] });
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [
      { premium: 115 }, { payout: 400, remainingCap: 1600 },
      { premium: 62 }, { payout: 100, remainingCap: 1100 },
    ] });
  });

  describe('validation', () => {
    it('uninsured or unknown damage type rejects by throwing an Error', () => {
      for (const itemType of ['amulet', 'broomstick']) {
        expect(() => claim([{ type: 'sword' }], [{ itemType, amount: 200 }])).toThrow(Error);
      }
    });
    it('premium 197.5 rounds up to 198 G', () => {
      expect(quote([{ type: 'sword' }, { type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(198);
      expect(quote([{ type: 'rune', cursed: true }, { type: 'rune', cursed: true }])).toBe(85);
    });
    it('2, 4 and 7 runes have base 50, 100 and 175 G, without partial blocks', () => {
      for (const [count, premium] of [[2, 60], [4, 115], [7, 198]]) {
        expect(quote(Array.from({ length: count }, () => ({ type: 'rune' })))).toBe(premium);
      }
    });
    it('2 runes plus moonstone base 75; 3 runes plus 3 moonstones base 120 G', () => {
      expect(quote([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(88);
      expect(quote(['rune', 'moonstone'].flatMap(type => Array.from({ length: 3 }, () => ({ type }))))).toBe(137);
    });
    it('enchantment 4 has no surcharge, curse still applies; cursed enchantment 5 stacks both', () => {
      expect(quote([{ type: 'sword', enchantment: 4 }])).toBe(115);
      expect(quote([{ type: 'sword', enchantment: 4, cursed: true }])).toBe(165);
      expect(quote([{ type: 'sword', enchantment: 5, cursed: true }])).toBe(195);
    });
    it('newcomer cursed steel sword enchantment 3 costs 165 G', () => {
      expect(quote([{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }], 0)).toBe(165);
    });
    it('loyal second contract cursed steel sword enchantment 7 costs 160 G', () => {
      const item = { type: 'sword', material: 'steel', enchantment: 7, cursed: true };
      expect(runScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
        { op: 'quote', items: [{ type: 'amulet' }] }, { op: 'quote', items: [item] },
      ] }).results).toEqual([{ premium: 59 }, { premium: 160 }]);
    });
    it('each catalogue entry independently contributes its insurance value to claim cap', () => {
      for (const [type, value] of Object.entries({ sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250 })) {
        expect(claim([{ type }], [{ itemType: type, amount: 0 }])).toEqual({ payout: 0, remainingCap: 2 * value });
        expect(claim([{ type }], [{ itemType: type, amount: 10000 }])).toEqual({ payout: 2 * value, remainingCap: 0 });
      }
    });
    it('sword plus amulet cap 3200; cursed sword cap 2000; sword plus rune block cap 3500 G', () => {
      expect(claim([{ type: 'sword' }, { type: 'amulet' }], []).remainingCap).toBe(3200);
      expect(claim([{ type: 'sword', cursed: true }], []).remainingCap).toBe(2000);
      expect(claim([{ type: 'sword' }, ...Array.from({ length: 3 }, () => ({ type: 'rune' }))], []).remainingCap).toBe(3500);
    });
    it('two swords cap 4000, two damages receive separate deductibles', () => {
      const items = [{ type: 'sword' }, { type: 'sword' }];
      expect(claim(items, []).remainingCap).toBe(4000);
      expect(claim(items, [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 }]))
        .toEqual({ payout: 600, remainingCap: 3400 });
    });
    it('dragon sword enchantment exactly 8 pays 400 G on damage 1000', () => {
      expect(claim([{ type: 'sword', material: 'dragon', enchantment: 8 }], [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
    });
    it('dragon sword enchantment 9 pays 400 G, high enchantment wins', () => {
      expect(claim([{ type: 'sword', material: 'dragon', enchantment: 9 }], [{ itemType: 'sword', amount: 1000 }]).payout).toBe(400);
    });
    it('dragon sword enchantment 5 pays 700 G on damage 800', () => {
      expect(claim([{ type: 'sword', material: 'dragon', enchantment: 5 }], [{ itemType: 'sword', amount: 800 }]).payout).toBe(700);
    });
    it('fractional payouts are summed before final rounding: 350.5 plus 350.5 pays 701 G', () => {
      expect(claim([{ type: 'sword', enchantment: 9 }, { type: 'amulet', enchantment: 9 }], [
        { itemType: 'sword', amount: 901 }, { itemType: 'amulet', amount: 901 },
      ])).toEqual({ payout: 701, remainingCap: 2499 });
    });
    it('schema example silver amulet for five-year customer quotes 59 and pays 100, cap 1100 G', () => {
      const result = cli({ customer: { yearsWithMHPCO: 5 }, steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ] });
      expect(result.status).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it('CLI rejection is nonzero with stderr and no stdout results for every specified invalid input', () => {
      const insured = { op: 'quote' as const, items: [{ type: 'sword' }] };
      const scenarios: Scenario[] = [
        { customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [{ type: 'broomstick' }] }] },
        { customer: { yearsWithMHPCO: 0 }, steps: [insured, { op: 'quote', items: [{ type: 'broomstick' }] }] },
      ];
      const invalidDamages: Damage[][] = [
        [{ itemType: 'amulet', amount: 200 }],
        [{ itemType: 'broomstick', amount: 200 }],
        [{ itemType: 'sword', amount: -200 }],
        [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 }],
      ];
      for (const damages of invalidDamages) {
        scenarios.push({ customer: { yearsWithMHPCO: 0 }, steps: [insured,
          { op: 'claim', policy: 0, incident: { cause: 'fire', damages } },
        ] });
      }
      for (const scenario of scenarios) {
        const result = cli(scenario);
        expect(result.error).toBeUndefined();
        expect(result.status).not.toBeNull();
        expect(result.status).not.toBe(0);
        expect(result.stderr.trim()).not.toBe('');
        expect(result.stdout).toBe('');
      }
    });
  });
});
