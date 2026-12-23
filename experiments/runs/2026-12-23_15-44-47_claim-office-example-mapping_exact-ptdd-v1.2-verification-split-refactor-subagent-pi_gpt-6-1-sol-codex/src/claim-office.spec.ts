import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';

function cli(steps: Step[], years = 0) {
  return spawnSync('./claim-office', [], { input: JSON.stringify({ customer: { yearsWithMHPCO: years }, steps }), encoding: 'utf8' });
}
function expectRejected(steps: Step[]) {
  const result = cli(steps);
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}
import { runScenario, type Item, type Step, type Damage } from './office.js';

function quote(items: Item[], years = 0) {
  return runScenario({ customer: { yearsWithMHPCO: years }, steps: [{ op: 'quote', items }] }).results[0].premium;
}
function scenario(steps: Step[], years = 0) {
  return runScenario({ customer: { yearsWithMHPCO: years }, steps }).results;
}
function claim(items: Item[], damages: Damage[]) {
  return scenario([{ op: 'quote', items }, { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages } }])[1];
}

describe('MHPCO claim office', () => {
  it('empty quote costs 5 G processing fee', () => {
    expect(quote([])).toBe(5);
  });
  it('main item catalogue premiums: sword 115, amulet 71, staff 93, potion 49 G', () => {
    for (const [type, premium] of [['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49]] as const) {
      expect(quote([{ type }])).toBe(premium);
    }
  });
  it('component grouping: 2 runes 60, 3 runes 71, 4 runes 115, 7 runes 198, mixed 88, two blocks 137 G', () => {
    const components = (runes: number, moons = 0): Item[] => [
      ...Array.from({ length: runes }, () => ({ type: 'rune' })),
      ...Array.from({ length: moons }, () => ({ type: 'moonstone' })),
    ];
    for (const [runes, moons, premium] of [[2, 0, 60], [3, 0, 71], [4, 0, 115], [7, 0, 198], [2, 1, 88], [3, 3, 137]]) {
      expect(quote(components(runes, moons))).toBe(premium);
    }
  });
  it('curse applies only to affected item: cursed sword plus amulet costs 231 G', () => {
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231);
  });
  it('enchantment threshold 5 adds 30 percent; curse and enchantment add independently', () => {
    for (const [enchantment, cursed, premium] of [[5, false, 145], [5, true, 195], [4, false, 115], [4, true, 165]] as const) {
      expect(quote([{ type: 'sword', enchantment, cursed }])).toBe(premium);
    }
    expect(quote([{ type: 'sword', enchantment: 5 }, { type: 'amulet' }])).toBe(211);
  });
  it('loyalty starts at exactly 2 years: sword costs 95 rather than 115 G', () => {
    expect(quote([{ type: 'sword' }], 2)).toBe(95);
    expect(quote([{ type: 'sword' }], 1)).toBe(115);
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }], 2)).toBe(199);
  });
  it('follow-up contracts discount base by 15 percent and still charge first insurance: 160 G integration', () => {
    const item = { type: 'sword', cursed: true, material: 'steel', enchantment: 7 };
    expect(scenario([{ op: 'quote', items: [] }, { op: 'quote', items: [item] }], 3)[1]).toEqual({ premium: 160 });
    expect(scenario(Array.from({ length: 3 }, () => ({ op: 'quote' as const, items: [{ type: 'sword' }] })))).toEqual([
      { premium: 115 }, { premium: 100 }, { premium: 100 },
    ]);
  });
  it('standard reimbursement subtracts 100 G and tracks catalogue insurance caps', () => {
    for (const [type, amount, payout, remainingCap] of [
      ['sword', 500, 400, 1600], ['amulet', 200, 100, 1100], ['staff', 300, 200, 1400],
      ['potion', 200, 100, 700], ['rune', 200, 100, 400], ['moonstone', 200, 100, 400],
    ] as const) {
      expect(claim([{ type, material: 'steel', enchantment: 3 }], [{ itemType: type, amount }])).toEqual({ payout, remainingCap });
    }
    expect(claim([{ type: 'sword' }], [{ itemType: 'sword', amount: 50 }])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('enchantment 8 halves reimbursement before deductible, even for dragon material', () => {
    expect(claim([{ type: 'sword', material: 'dragon', enchantment: 8 }], [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    expect(claim([{ type: 'sword', material: 'dragon', enchantment: 7 }], [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 900, remainingCap: 1100 });
  });
  it('deductible applies per damaged item: sword 500 plus amulet 300 pays 600 G', () => {
    expect(claim([{ type: 'sword' }, { type: 'amulet' }], [
      { itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 },
    ])).toEqual({ payout: 600, remainingCap: 2600 });
    expect(claim([{ type: 'sword' }], [])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('payout 350.5 rounds down to 350 G', () => {
    expect(claim([{ type: 'sword', enchantment: 8 }], [{ itemType: 'sword', amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('successive sword claims pay 1400 then 600 then 0 G, exhausting 2000 G cap', () => {
    const damage: Step = { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } };
    expect(scenario([{ op: 'quote', items: [{ type: 'sword' }] }, damage, damage, damage])).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
    ]);
  });
  it('unknown quote type rejects with nonzero CLI status, stderr and no stdout', () => {
    for (const type of ['broomstick', 'constructor', '__proto__']) {
      expectRejected([{ op: 'quote', items: [{ type: 'sword' }] }, { op: 'quote', items: [{ type }] }]);
    }
  });
  it('excess same-type damage entries reject the whole claim', () => {
    expectRejected([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages: [
        { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
      ] } },
    ]);
  });
  it('negative damage -200 rejects with nonzero status and stderr', () => {
    expectRejected([{ op: 'quote', items: [{ type: 'sword' }] }, {
      op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -200 }] },
    }]);
  });

  describe('validation', () => {
    it('uninsured or unknown damage types reject with nonzero status and stderr', () => {
      for (const itemType of ['amulet', 'broomstick']) {
        expectRejected([{ op: 'quote', items: [{ type: 'sword' }] }, {
          op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType, amount: 200 }] },
        }]);
      }
    });
    it('newcomer cursed steel sword enchantment 3 costs 165 G', () => {
      expect(quote([{ type: 'sword', cursed: true, material: 'steel', enchantment: 3 }])).toBe(165);
    });
    it('cursed sword plus plain amulet has base 160 and item surcharge 50 G before policy modifiers', () => {
      const plain = quote([{ type: 'sword' }, { type: 'amulet' }])!;
      const cursed = quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])!;
      expect(plain - 16 - 5).toBe(160);
      expect(cursed - plain).toBe(50);
      expect(cursed - 16 - 5).toBe(210);
    });
    it('premium 197.5 rounds up to 198 G', () => {
      expect(quote(Array.from({ length: 7 }, () => ({ type: 'rune' })))).toBe(198);
      expect(quote([{ type: 'rune', cursed: true }])).toBe(45);
    });
    it('fractional reimbursements are summed before final rounding', () => {
      expect(claim([{ type: 'sword', enchantment: 8 }, { type: 'amulet', enchantment: 8 }], [
        { itemType: 'sword', amount: 901 }, { itemType: 'amulet', amount: 901 },
      ])).toEqual({ payout: 701, remainingCap: 2499 });
    });
    it('dragon enchantments 9 and 5 pay 400 and 700 G; steel enchantment 9 pays 400 G', () => {
      for (const [material, enchantment, amount, payout] of [['dragon', 9, 1000, 400], ['dragon', 5, 800, 700], ['steel', 9, 1000, 400]] as const) {
        expect(claim([{ type: 'sword', material, enchantment }], [{ itemType: 'sword', amount }])).toEqual({ payout, remainingCap: 2000 - payout });
      }
    });
    it('two swords insure 2000 G, cap 4000 G, and each damage gets its own deductible', () => {
      const swords = [{ type: 'sword' }, { type: 'sword' }];
      expect(quote(swords)).toBe(225);
      expect(claim(swords, [])).toEqual({ payout: 0, remainingCap: 4000 });
      expect(claim(swords, [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 500 }])).toEqual({ payout: 800, remainingCap: 3200 });
      expect(claim([{ type: 'sword', enchantment: 8 }, { type: 'sword', enchantment: 3 }], [
        { itemType: 'sword', amount: 1000 }, { itemType: 'sword', amount: 1000 },
      ])).toEqual({ payout: 1300, remainingCap: 2700 });
    });
    it('sword plus amulet cap is 3200 G', () => {
      expect(claim([{ type: 'sword' }, { type: 'amulet' }], [])).toEqual({ payout: 0, remainingCap: 3200 });
    });
    it('cursed sword premium 165 G still has cap 2000 G', () => {
      const items = [{ type: 'sword', cursed: true }];
      expect(quote(items)).toBe(165);
      expect(claim(items, [])).toEqual({ payout: 0, remainingCap: 2000 });
      expect(claim(items, [{ itemType: 'sword', amount: 5000 }])).toEqual({ payout: 2000, remainingCap: 0 });
    });
    it('sword plus 3 runes insure 1750 G, cap 3500 G despite block discount', () => {
      const items = [{ type: 'sword' }, ...Array.from({ length: 3 }, () => ({ type: 'rune' }))];
      expect(quote(items)).toBe(181);
      expect(claim(items, [])).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it('schema example: loyal amulet quote 59 G and fire claim 100 G, remaining cap 1100 G', () => {
      const output = cli([
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ], 5);
      expect(output.status).toBe(0);
      expect(output.stderr).toBe('');
      expect(JSON.parse(output.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it('claims reference zero-based quote step indices, not quote ordinals', () => {
      const output = cli([
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] } },
        { op: 'quote', items: [{ type: 'amulet' }] },
        { op: 'claim', policy: 2, incident: { cause: 'ice', damages: [{ itemType: 'amulet', amount: 200 }] } },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] } },
      ]);
      expect(output.status).toBe(0);
      expect(output.stderr).toBe('');
      expect(JSON.parse(output.stdout)).toEqual({ results: [
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 400, remainingCap: 1200 },
      ] });
    });
    it('rune and moonstone each insure 250 G and use ordinary reimbursement', () => {
      for (const type of ['rune', 'moonstone']) {
        expect(quote([{ type }])).toBe(33);
        expect(claim([{ type }], [{ itemType: type, amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
      }
    });
  });
});
