import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario, type Item, type Step } from './office';

const item = (type: string, extra: Partial<Item> = {}): Item => ({ type, ...extra });
const quote = (items: Item[]): Step => ({ op: 'quote', items });
const results = (steps: Step[], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps }).results;
const premium = (items: Item[], years = 0) => results([quote(items)], years)[0].premium;
const claim = (damages: { itemType: string; amount: number }[], policy = 0): Step =>
  ({ op: 'claim', policy, incident: { cause: 'dragon attack', damages } });
const damage = (itemType: string, amount: number) => ({ itemType, amount });
const settlement = (items: Item[], damages: { itemType: string; amount: number }[]) =>
  results([quote(items), claim(damages)])[1];


const cli = (steps: Step[], yearsWithMHPCO = 0) => spawnSync('./claim-office', [], {
  input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8',
});
const expectRejected = (steps: Step[]) => {
  const output = cli(steps);
  expect(output.status).not.toBe(0);
  expect(output.stderr.trim()).not.toBe('');
  expect(output.stdout).toBe('');
};

describe('claim office', () => {
  it('empty quote costs 5 G', () => {
    expect(premium([])).toBe(5);
  });
  it('new sword costs 115 G', () => {
    expect(premium([item('sword')])).toBe(115);
  });
  it('amulet, staff and potion cost 71, 93 and 49 G', () => {
    expect(['amulet', 'staff', 'potion'].map(type => premium([item(type)]))).toEqual([71, 93, 49]);
  });
  it('two runes cost 60 G including assessment and fee', () => {
    expect(premium([item('rune'), item('rune')])).toBe(60);
  });
  it('exactly three runes cost 71 G', () => {
    expect(premium(Array.from({ length: 3 }, () => item('rune')))).toBe(71);
  });
  it('cursed newcomer sword costs 165 G', () => {
    expect(premium([item('sword', { cursed: true, material: 'steel', enchantment: 3 })])).toBe(165);
  });
  it('enchantment 5 sword costs 145 G', () => {
    expect(premium([item('sword', { enchantment: 5 })])).toBe(145);
  });
  it('exactly two years gives sword premium 95 G', () => {
    expect(premium([item('sword')], 2)).toBe(95);
  });
  it('second sword quote costs 100 G', () => {
    expect(results([quote([item('sword')]), quote([item('sword')])])).toEqual([
      { premium: 115 }, { premium: 100 },
    ]);
  });
  it('premium 197.5 rounds up to 198 G', () => {
    expect(premium(Array.from({ length: 7 }, () => item('rune')))).toBe(198);
  });
  it('regular steel enchantment 3 sword damage 500 pays 400, remaining cap 1600', () => {
    expect(settlement([item('sword', { material: 'steel', enchantment: 3 })], [damage('sword', 500)]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('enchantment 8 dragon sword damage 1000 pays 400', () => {
    expect(settlement([item('sword', { material: 'dragon', enchantment: 8 })], [damage('sword', 1000)]))
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('sword and amulet damage 500 and 300 pays 600 with separate deductibles', () => {
    expect(settlement([item('sword'), item('amulet')], [damage('sword', 500), damage('amulet', 300)]))
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('successive sword claims 1500 pay 1400 then 600, exhausting cap', () => {
    expect(results([quote([item('sword')]), claim([damage('sword', 1500)]),
      claim([damage('sword', 1500)]), claim([damage('sword', 500)])]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
      { payout: 0, remainingCap: 0 },
    ]);
  });
  it('fractional payout 350.5 rounds down to 350', () => {
    expect(settlement([item('sword', { enchantment: 8 })], [damage('sword', 901)]))
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('unknown quote type rejects CLI with stderr and no stdout', () => {
    expectRejected([quote([item('broomstick')])]);
  });
  it('more sword damages than insured swords rejects whole claim', () => {
    expectRejected([quote([item('sword')]), claim([damage('sword', 500), damage('sword', 300)])]);
  });
  it('negative damage -200 rejects CLI with stderr', () => {
    expectRejected([quote([item('sword')]), claim([damage('sword', -200)])]);
  });
  describe('validation', () => {
    it('high-enchantment sword plus plain amulet costs 211 G: risk is item scoped', () => {
      expect(premium([item('sword', { enchantment: 5 }), item('amulet')])).toBe(211);
    });
    it('two-year sword plus amulet costs 149 G: loyalty uses policy base', () => {
      expect(premium([item('sword'), item('amulet')], 2)).toBe(149);
    });
    it('second sword plus amulet contract costs 157 G: follow-up uses policy base', () => {
      expect(results([quote([item('potion')]), quote([item('sword'), item('amulet')])]))
        .toEqual([{ premium: 49 }, { premium: 157 }]);
    });
    it('uninsured amulet claim rejects whole CLI scenario', () => {
      expectRejected([quote([item('sword')]), claim([damage('amulet', 200)])]);
    });
    it('four runes cost 115 G, seven runes cost 198 G: no blocks', () => {
      expect([4, 7].map(count => premium(Array.from({ length: count }, () => item('rune')))))
        .toEqual([115, 198]);
    });
    it('two runes plus moonstone cost 88 G: distinct types', () => {
      expect(premium([item('rune'), item('rune'), item('moonstone')])).toBe(88);
    });
    it('three runes plus three moonstones cost 137 G: two blocks', () => {
      expect(premium(['rune', 'moonstone'].flatMap(type => Array.from({ length: 3 }, () => item(type)))))
        .toBe(137);
    });
    it('moonstone standalone costs 33 G and block of three costs 71 G', () => {
      expect([1, 3].map(count => premium(Array.from({ length: count }, () => item('moonstone')))))
        .toEqual([33, 71]);
    });
    it('cursed sword plus plain amulet costs 231 G: curse is item scoped', () => {
      expect(premium([item('sword', { cursed: true }), item('amulet')])).toBe(231);
    });
    it('cursed enchantment 5 sword costs 195 G: additive item risks', () => {
      expect(premium([item('sword', { cursed: true, enchantment: 5 })])).toBe(195);
    });
    it('enchantment 4 sword costs 115 G, cursed costs 165 G', () => {
      expect([false, true].map(cursed => premium([item('sword', { cursed, enchantment: 4 })])))
        .toEqual([115, 165]);
    });
    it('one year gets no loyalty; three years does', () => {
      expect([1, 3].map(years => premium([item('sword')], years))).toEqual([115, 95]);
    });
    it('long-standing second cursed enchantment 7 sword costs 160 G', () => {
      expect(results([quote([item('potion')]), quote([item('sword', {
        material: 'steel', cursed: true, enchantment: 7,
      })])], 3)).toEqual([{ premium: 41 }, { premium: 160 }]);
    });
    it('rune damage 200 pays 100, remaining cap 400', () => {
      expect(settlement([item('rune')], [damage('rune', 200)])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it('dragon enchantment 9 sword damage 1000 pays 400: enchantment wins', () => {
      expect(settlement([item('sword', { material: 'dragon', enchantment: 9 })], [damage('sword', 1000)]))
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('dragon enchantment 5 sword damage 800 pays 700', () => {
      expect(settlement([item('sword', { material: 'dragon', enchantment: 5 })], [damage('sword', 800)]))
        .toEqual({ payout: 700, remainingCap: 1300 });
    });
    it('steel enchantment 9 sword damage 1000 pays 400', () => {
      expect(settlement([item('sword', { material: 'steel', enchantment: 9 })], [damage('sword', 1000)]))
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('two swords insure 2000, cap 4000, and accept two separate damages', () => {
      expect(results([quote([item('sword'), item('sword')]), claim([]),
        claim([damage('sword', 500), damage('sword', 300)])]).slice(1)).toEqual([
        { payout: 0, remainingCap: 4000 }, { payout: 600, remainingCap: 3400 },
      ]);
    });
    it('sword plus amulet cap is 3200', () => {
      expect(settlement([item('sword'), item('amulet')], [])).toEqual({ payout: 0, remainingCap: 3200 });
    });
    it('cursed sword premium 165 does not raise cap above 2000', () => {
      expect(results([quote([item('sword', { cursed: true })]), claim([])]))
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('sword plus three runes insure 1750, cap 3500', () => {
      const items = [item('sword'), ...Array.from({ length: 3 }, () => item('rune'))];
      expect(results([quote(items), claim([])]))
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it('amulet insurance cap 1200, staff 1600, potion 800, moonstone 500', () => {
      for (const [type, cap] of [['amulet', 1200], ['staff', 1600], ['potion', 800], ['moonstone', 500]] as const) {
        expect(results([quote([item(type)]), claim([]), claim([damage(type, 200)])]).slice(1)).toEqual([
          { payout: 0, remainingCap: cap }, { payout: 100, remainingCap: cap - 100 },
        ]);
      }
    });
    it('unknown claim item rejects CLI with stderr', () => {
      expectRejected([quote([item('sword')]), claim([damage('broomstick', 500)])]);
    });
    it('schema example: five-year amulet premium 59, claim 200 pays 100 remaining 1100', () => {
      const output = cli([
        quote([item('amulet', { material: 'silver', enchantment: 2, cursed: false })]),
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage('amulet', 200)] } },
      ], 5);
      expect(output.status).toBe(0);
      expect(output.stderr).toBe('');
      expect(JSON.parse(output.stdout)).toEqual({ results: [
        { premium: 59 }, { payout: 100, remainingCap: 1100 },
      ] });
    });
    it('claim policy reference is quote step index, not quote count', () => {
      expect(results([
        quote([item('sword')]), claim([damage('sword', 500)]), quote([item('amulet')]),
        claim([damage('amulet', 300)], 2), claim([damage('sword', 1700)], 0),
      ])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 200, remainingCap: 1000 }, { payout: 1600, remainingCap: 0 },
      ]);
    });
    it('intermediate payout fractions retained until total: two 350.5 payouts yield 701', () => {
      expect(settlement([item('sword', { enchantment: 8 }), item('sword', { enchantment: 8 })],
        [damage('sword', 901), damage('sword', 901)]))
        .toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('damage below deductible never produces negative payout', () => {
      for (const amount of [0, 50, 100]) {
        expect(settlement([item('sword')], [damage('sword', amount)]))
          .toEqual({ payout: 0, remainingCap: 2000 });
      }
      expect(settlement([item('sword', { enchantment: 8 })], [damage('sword', 150)]))
        .toEqual({ payout: 0, remainingCap: 2000 });
    });
  });
});
