import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario, type Item, type Damage, type Scenario } from './office.js';

const item = (type: string, extra: Partial<Item> = {}): Item => ({ type, ...extra });
const quote = (items: Item[]) => ({ op: 'quote' as const, items });
const claim = (damages: Damage[] = [], policy = 0) => ({ op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages } });
const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });
const run = (steps: Scenario['steps'], yearsWithMHPCO = 0) => runScenario({ customer: { yearsWithMHPCO }, steps }).results;
const premium = (items: Item[], expected: number, years = 0) => expect(run([quote(items)], years)).toEqual([{ premium: expected }]);
const payout = (items: Item[], damages: Damage[], expected: number, remainingCap: number) => expect(run([quote(items), claim(damages)])[1]).toEqual({ payout: expected, remainingCap });
const cli = (steps: Scenario['steps'], yearsWithMHPCO = 0) => spawnSync('./claim-office', [], { input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8' });
const rejectsCli = (steps: Scenario['steps']) => {
  const result = cli(steps);
  expect(result.error).toBeUndefined();
  expect(result.status).not.toBeNull();
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
};

describe('Claim office', () => {
  it('01 empty quote costs 5 G', () => premium([], 5));
  it('02 sword base 100 plus first insurance gives 115 G', () => premium([item('sword')], 115));
  it('03 amulet base 60 plus first insurance gives 71 G', () => premium([item('amulet')], 71));
  it('04 staff base 80 plus first insurance gives 93 G', () => premium([item('staff')], 93));
  it('05 potion base 40 plus first insurance gives 49 G', () => premium([item('potion')], 49));
  it('06 two runes base 50 give 60 G', () => premium([item('rune'), item('rune')], 60));
  it('07 exactly three runes base 60 give 71 G', () => premium(Array.from({ length: 3 }, () => item('rune')), 71));
  it('08 cursed newcomer sword costs 165 G', () => premium([item('sword', { cursed: true, material: 'steel', enchantment: 3 })], 165));
  it('09 enchantment 5 sword costs 145 G', () => premium([item('sword', { enchantment: 5 })], 145));
  it('10 exactly two customer years give sword premium 95 G', () => premium([item('sword')], 95, 2));
  it('11 second quote of loyal cursed enchanted sword costs 160 G', () => {
    const sword = item('sword', { cursed: true, material: 'steel', enchantment: 7 });
    expect(run([quote([sword]), quote([sword])], 3)).toEqual([{ premium: 175 }, { premium: 160 }]);
  });
  it('12 seven runes base 175 round premium 197.5 up to 198 G', () => premium(Array.from({ length: 7 }, () => item('rune')), 198));
  it('13 regular steel enchantment 3 sword damage 500 pays 400 cap 1600', () => payout([item('sword', { material: 'steel', enchantment: 3 })], [damage('sword', 500)], 400, 1600));
  it('14 enchantment 8 dragon sword damage 1000 pays 400 cap 1600', () => payout([item('sword', { material: 'dragon', enchantment: 8 })], [damage('sword', 1000)], 400, 1600));
  it('15 damage 901 to enchantment 9 sword rounds payout 350.5 down to 350', () => payout([item('sword', { enchantment: 9 })], [damage('sword', 901)], 350, 1650));
  it('16 sword and amulet damage 500 and 300 pay 600 with separate deductibles', () => payout([item('sword'), item('amulet')], [damage('sword', 500), damage('amulet', 300)], 600, 2600));
  it('17 two successive sword damages 1500 pay 1400 then 600 and exhaust cap', () => {
    expect(run([quote([item('sword')]), claim([damage('sword', 1500)]), claim([damage('sword', 1500)])])).toEqual([{ premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }]);
  });
  it('40 sword and three runes insurance sum 1750 cap 3500', () => payout([item('sword'), ...Array.from({ length: 3 }, () => item('rune'))], [], 0, 3500));
  it('42 staff insurance sum 800 cap 1600', () => payout([item('staff')], [], 0, 1600));
  it('43 potion insurance sum 400 cap 800', () => payout([item('potion')], [], 0, 800));
  it('44 moonstone base 25 premium 33 insurance sum 250 cap 500', () => expect(run([quote([item('moonstone')]), claim()])).toEqual([{ premium: 33 }, { payout: 0, remainingCap: 500 }]));
  it('18 unknown quote type rejects with an error (CLI nonzero stderr no stdout)', () => {
    const steps = [quote([item('broomstick')])];
    expect(() => run(steps)).toThrow();
    rejectsCli(steps);
  });
  it('20 more sword damages than insured swords rejects the whole claim', () => expect(() => run([quote([item('sword')]), claim([damage('sword', 500), damage('sword', 300)])])).toThrow());
  it('21 negative damage minus 200 rejects with an error', () => expect(() => run([quote([item('sword')]), claim([damage('sword', -200)])])).toThrow());
  it('22 damage below deductible pays zero and preserves cap', () => payout([item('sword')], [damage('sword', 50)], 0, 2000));

  describe('validation', () => {
    it('19 uninsured amulet damage rejects with an error', () => expect(() => run([quote([item('sword')]), claim([damage('amulet', 200)])])).toThrow());
    it('23 executable CLI reads schema scenario and returns premium 59 payout 100 cap 1100', () => {
      const result = cli([quote([item('amulet', { material: 'silver', enchantment: 2, cursed: false })]), claim([damage('amulet', 200)])], 5);
      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
      expect(result.stderr).toBe('');
      expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it('24 four runes have no block base 100 premium 115', () => premium(Array.from({ length: 4 }, () => item('rune')), 115));
    it('25 two runes and moonstone base 75 premium 88', () => premium([item('rune'), item('rune'), item('moonstone')], 88));
    it('26 three runes and three moonstones base 120 premium 137', () => premium([...Array.from({ length: 3 }, () => item('rune')), ...Array.from({ length: 3 }, () => item('moonstone'))], 137));
    it('27 cursed sword and plain amulet base 160 curse 50 premium 231', () => premium([item('sword', { cursed: true }), item('amulet')], 231));
    it('28 enchantment 5 cursed sword stacks surcharges premium 195', () => premium([item('sword', { cursed: true, enchantment: 5 })], 195));
    it('29 enchantment 4 plain sword premium 115', () => premium([item('sword', { enchantment: 4, cursed: false })], 115));
    it('30 enchantment 4 cursed sword premium 165', () => premium([item('sword', { enchantment: 4, cursed: true })], 165));
    it('31 customer below two years has no loyalty discount premium 115', () => premium([item('sword')], 115, 1));
    it('32 rune damage 200 pays 100 cap 400', () => payout([item('rune')], [damage('rune', 200)], 100, 400));
    it('33 dragon enchantment 9 damage 1000 pays 400', () => payout([item('sword', { material: 'dragon', enchantment: 9 })], [damage('sword', 1000)], 400, 1600));
    it('34 dragon enchantment 5 damage 800 pays 700', () => payout([item('sword', { material: 'dragon', enchantment: 5 })], [damage('sword', 800)], 700, 1300));
    it('35 steel enchantment 9 damage 1000 pays 400', () => payout([item('sword', { material: 'steel', enchantment: 9 })], [damage('sword', 1000)], 400, 1600));
    it('36 two swords insurance sum 2000 cap 4000', () => payout([item('sword'), item('sword')], [], 0, 4000));
    it('37 two sword entries damage 500 each pay 800 cap 3200', () => payout([item('sword'), item('sword')], [damage('sword', 500), damage('sword', 500)], 800, 3200));
    it('38 sword and amulet insurance sum 1600 cap 3200', () => payout([item('sword'), item('amulet')], [], 0, 3200));
    it('39 cursed sword premium 165 still has cap 2000', () => expect(run([quote([item('sword', { cursed: true })]), claim()])).toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]));
    it('41 amulet insurance sum 600 cap 1200', () => payout([item('amulet')], [], 0, 1200));
    it('45 unknown damage type rejects with an error', () => expect(() => run([quote([item('sword')]), claim([damage('broomstick', 200)])])).toThrow());
    it('46 cap stays zero on a third claim after exhaustion', () => {
      const results = run([quote([item('sword')]), claim([damage('sword', 1500)]), claim([damage('sword', 1500)]), claim([damage('sword', 1500)])]);
      expect(results[3]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it('47 policy references are step indices and histories count quotes not claims', () => {
      expect(run([quote([item('sword')]), claim([damage('sword', 500)]), quote([item('amulet')]), claim([damage('amulet', 200)], 2), claim([], 0)])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 }, { payout: 100, remainingCap: 1100 }, { payout: 0, remainingCap: 1600 },
      ]);
    });
    it('48 two fractional item payouts round only final total: 901 and 901 pay 701', () => payout([item('sword', { enchantment: 9 }), item('sword', { enchantment: 9 })], [damage('sword', 901), damage('sword', 901)], 701, 3299));
    it('49 CLI unknown damage rejects nonzero with stderr and no stdout', () => rejectsCli([quote([item('sword')]), claim([damage('broomstick', 200)])]));
    it('50 CLI negative damage rejects nonzero with stderr and no stdout', () => rejectsCli([quote([item('sword')]), claim([damage('sword', -200)])]));
    it('51 CLI excessive damage entries reject nonzero with stderr and no stdout', () => rejectsCli([quote([item('sword')]), claim([damage('sword', 500), damage('sword', 300)])]));
    it('52 CLI uninsured amulet rejects nonzero with stderr and no stdout', () => rejectsCli([quote([item('sword')]), claim([damage('amulet', 200)])]));
  });
});
