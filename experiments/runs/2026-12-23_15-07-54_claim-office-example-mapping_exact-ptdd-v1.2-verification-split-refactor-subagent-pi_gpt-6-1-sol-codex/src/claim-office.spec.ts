import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario, type Scenario } from './office.js';

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
type Damage = { itemType: string; amount: number };
const item = (type: string, extra: Omit<Item, 'type'> = {}): Item => ({ type, ...extra });
const copies = (count: number, type: string): Item[] => Array.from({ length: count }, () => item(type));
const quote = (items: Item[]) => ({ op: 'quote', items });
const claim = (damages: Damage[], policy = 0) => ({ op: 'claim', policy, incident: { cause: 'dragon attack', damages } });
const damage = (itemType: string, amount: number): Damage => ({ itemType, amount });
const scenario = (steps: unknown[], yearsWithMHPCO = 0) => ({ customer: { yearsWithMHPCO }, steps });
const premium = (value: number) => ({ premium: value });
const payout = (value: number, remainingCap: number) => ({ payout: value, remainingCap });
const q = (items: Item[], value: number, years = 0) => ({ input: scenario([quote(items)], years), expected: [premium(value)] });
const c = (items: Item[], damages: Damage[], value: number, cap: number) => ({ input: scenario([quote(items), claim(damages)]), claimExpected: payout(value, cap) });
const sword = item('sword', { material: 'steel', enchantment: 3 });
const dragon = (enchantment: number) => item('sword', { material: 'dragon', enchantment });
const cases = {
  'empty items premium 5': q([], 5),
  'sword base 100 yields premium 115': q([sword], 115),
  'amulet base 60 yields premium 71': q([item('amulet')], 71),
  'staff base 80 yields premium 93': q([item('staff')], 93),
  'potion base 40 yields premium 49': q([item('potion')], 49),
  '2 runes base 50 yields premium 60': q(copies(2, 'rune'), 60),
  '3 runes block base 60 yields premium 71': q(copies(3, 'rune'), 71),
  'cursed sword newcomer premium 165': q([item('sword', { cursed: true, enchantment: 3, material: 'steel' })], 165),
  'enchantment exactly 5 sword premium 145': q([item('sword', { enchantment: 5 })], 145),
  'exactly 2 years loyalty sword premium 95': q([sword], 95, 2),
  'second quote cursed enchanted sword at 3 years premium 160': {
    input: scenario([quote([sword]), quote([item('sword', { cursed: true, enchantment: 7, material: 'steel' })])], 3), expected: [premium(95), premium(160)]
  },
  'standard steel sword damage 500 pays 400 remaining 1600': c([sword], [damage('sword', 500)], 400, 1600),
  'enchantment 8 dragon damage 1000 pays 400 remaining 1600': c([dragon(8)], [damage('sword', 1000)], 400, 1600),
  'two damaged items 500 and 300 pay 600 remaining 2600': c([sword, item('amulet')], [damage('sword', 500), damage('amulet', 300)], 600, 2600),
  'successive sword claims 1500 pay 1400 then 600 cap exhausted': {
    input: scenario([quote([sword]), claim([damage('sword', 1500)]), claim([damage('sword', 1500)])]), expected: [premium(115), payout(1400, 600), payout(600, 0)]
  },
  'unknown quote type broomstick rejects via CLI stderr and no stdout': { input: scenario([quote([item('broomstick')])]), rejects: true },
  'uninsured amulet damage rejects whole claim via CLI': { input: scenario([quote([sword]), claim([damage('amulet', 200)])]), rejects: true },
  'two sword damages with one insured rejects whole claim via CLI': { input: scenario([quote([sword]), claim([damage('sword', 500), damage('sword', 500)])]), rejects: true },
  'negative damage -200 rejects via CLI': { input: scenario([quote([sword]), claim([damage('sword', -200)])]), rejects: true },
  'premium 197.5 rounds up to 198': q([...copies(7, 'rune')], 198),
  'payout 350.5 rounds down to 350': c([dragon(8)], [damage('sword', 901)], 350, 1650),
  'fractional damage intermediates summed before rounding pay 701': c([dragon(8), dragon(8)], [damage('sword', 901), damage('sword', 901)], 701, 3299),
  '4 runes no block base 100 premium 115': q(copies(4, 'rune'), 115),
  '7 runes no repeated blocks base 175 premium 198': q(copies(7, 'rune'), 198),
  '2 runes and 1 moonstone no block base 75 premium 88': q([...copies(2, 'rune'), item('moonstone')], 88),
  '3 runes and 3 moonstones two blocks base 120 premium 137': q([...copies(3, 'rune'), ...copies(3, 'moonstone')], 137),
  'cursed sword and plain amulet base 160 plus curse 50 premium 231': q([item('sword', { cursed: true }), item('amulet')], 231),
  'enchanted sword and plain amulet premium 211 item scoped surcharge': q([item('sword', { enchantment: 5 }), item('amulet')], 211),
  'cursed enchantment 5 sword both surcharges premium 195': q([item('sword', { cursed: true, enchantment: 5 })], 195),
  'enchantment 4 plain sword premium 115': q([item('sword', { enchantment: 4 })], 115),
  'enchantment 4 cursed sword premium 165': q([item('sword', { enchantment: 4, cursed: true })], 165),
  '1 year no loyalty premium 115': q([sword], 115, 1),
  'second quote new plain sword still assessment premium 100': { input: scenario([quote([sword]), quote([sword])]), expected: [premium(115), premium(100)] },
  'rune damage 200 pays 100 remaining 400': c([item('rune')], [damage('rune', 200)], 100, 400),
  'dragon enchantment 9 damage 1000 pays 400': c([dragon(9)], [damage('sword', 1000)], 400, 1600),
  'dragon enchantment 5 damage 800 pays 700': c([dragon(5)], [damage('sword', 800)], 700, 1300),
  'steel enchantment 9 damage 1000 pays 400': c([item('sword', { material: 'steel', enchantment: 9 })], [damage('sword', 1000)], 400, 1600),
  'two swords insurance sum 2000 cap 4000': c([sword, sword], [], 0, 4000),
  'two sword damages each own deductible pay 800 remaining 3200': c([sword, sword], [damage('sword', 500), damage('sword', 500)], 800, 3200),
  'sword amulet insurance sum 1600 cap 3200': c([sword, item('amulet')], [], 0, 3200),
  'cursed sword premium 165 cap unchanged 2000': { input: scenario([quote([item('sword', { cursed: true })]), claim([])]), expected: [premium(165), payout(0, 2000)] },
  'sword 3 runes insurance sum 1750 cap 3500': c([sword, ...copies(3, 'rune')], [], 0, 3500),
  'amulet insurance value 600 cap 1200': c([item('amulet')], [], 0, 1200),
  'staff insurance value 800 cap 1600': c([item('staff')], [], 0, 1600),
  'potion insurance value 400 cap 800': c([item('potion')], [], 0, 800),
  'moonstone insurance value 250 cap 500': c([item('moonstone')], [], 0, 500),
  'unknown damage type rejects via CLI stderr': { input: scenario([quote([sword]), claim([damage('broomstick', 200)])]), rejects: true },
  'damage below deductible pays zero never negative': c([sword], [damage('sword', 50)], 0, 2000),
  'schema CLI example silver amulet at 5 years premium 59 payout 100 cap 1100': { input: scenario([quote([item('amulet', { material: 'silver', enchantment: 2, cursed: false })]), claim([damage('amulet', 200)])], 5), expected: [premium(59), payout(100, 1100)], cli: true },
  'policy references step index after intervening claim': { input: scenario([quote([sword]), claim([]), quote([item('amulet')]), claim([damage('amulet', 200)], 2)]), expected: [premium(115), payout(0, 2000), premium(62), payout(100, 1100)] },
  'independent policies retain independent caps': { input: scenario([quote([sword]), quote([sword]), claim([damage('sword', 1500)], 0), claim([damage('sword', 1500)], 1)]), expected: [premium(115), premium(100), payout(1400, 600), payout(1400, 600)] },
  'moonstone single base 25 premium 33': q([item('moonstone')], 33),
  'empty scenario results remain empty': { input: scenario([]), expected: [] },
};

type CaseName = keyof typeof cases;
// Activated examples call this shared observation helper; all future examples remain todo.
function check(name: CaseName) {
  const example = cases[name];
  if ('rejects' in example || 'cli' in example) {
    const result = spawnSync('./claim-office', { input: JSON.stringify(example.input), encoding: 'utf8' });
    if ('rejects' in example) {
      expect(result.status).not.toBe(0);
      expect(result.stderr.trim()).not.toBe('');
      expect(result.stdout).toBe('');
    } else {
      expect(result.status, result.stderr).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({ results: example.expected });
    }
    return;
  }
  const actual = runScenario(example.input as Scenario);
  if ('claimExpected' in example) expect(actual.results[1]).toEqual(example.claimExpected);
  else expect(actual).toEqual({ results: example.expected });
}

describe('MHPCO claim office', () => {
  it('empty items premium 5', () => check('empty items premium 5'));
  it('sword base 100 yields premium 115', () => check('sword base 100 yields premium 115'));
  it('amulet base 60 yields premium 71', () => check('amulet base 60 yields premium 71'));
  it('staff base 80 yields premium 93', () => check('staff base 80 yields premium 93'));
  it('potion base 40 yields premium 49', () => check('potion base 40 yields premium 49'));
  it('2 runes base 50 yields premium 60', () => check('2 runes base 50 yields premium 60'));
  it('3 runes block base 60 yields premium 71', () => check('3 runes block base 60 yields premium 71'));
  it('cursed sword newcomer premium 165', () => check('cursed sword newcomer premium 165'));
  it('enchantment exactly 5 sword premium 145', () => check('enchantment exactly 5 sword premium 145'));
  it('exactly 2 years loyalty sword premium 95', () => check('exactly 2 years loyalty sword premium 95'));
  it('second quote cursed enchanted sword at 3 years premium 160', () => check('second quote cursed enchanted sword at 3 years premium 160'));
  it('standard steel sword damage 500 pays 400 remaining 1600', () => check('standard steel sword damage 500 pays 400 remaining 1600'));
  it('enchantment 8 dragon damage 1000 pays 400 remaining 1600', () => check('enchantment 8 dragon damage 1000 pays 400 remaining 1600'));
  it('two damaged items 500 and 300 pay 600 remaining 2600', () => check('two damaged items 500 and 300 pay 600 remaining 2600'));
  it('successive sword claims 1500 pay 1400 then 600 cap exhausted', () => check('successive sword claims 1500 pay 1400 then 600 cap exhausted'));
  it('unknown quote type broomstick rejects via CLI stderr and no stdout', () => check('unknown quote type broomstick rejects via CLI stderr and no stdout'));
  it('uninsured amulet damage rejects whole claim via CLI', () => check('uninsured amulet damage rejects whole claim via CLI'));
  it('two sword damages with one insured rejects whole claim via CLI', () => check('two sword damages with one insured rejects whole claim via CLI'));
  it('negative damage -200 rejects via CLI', () => check('negative damage -200 rejects via CLI'));
  it('premium 197.5 rounds up to 198', () => check('premium 197.5 rounds up to 198'));
  it('payout 350.5 rounds down to 350', () => check('payout 350.5 rounds down to 350'));

  describe('validation', () => {
    it('fractional damage intermediates summed before rounding pay 701', () => check('fractional damage intermediates summed before rounding pay 701'));
    it('4 runes no block base 100 premium 115', () => check('4 runes no block base 100 premium 115'));
    it('7 runes no repeated blocks base 175 premium 198', () => check('7 runes no repeated blocks base 175 premium 198'));
    it('2 runes and 1 moonstone no block base 75 premium 88', () => check('2 runes and 1 moonstone no block base 75 premium 88'));
    it('3 runes and 3 moonstones two blocks base 120 premium 137', () => check('3 runes and 3 moonstones two blocks base 120 premium 137'));
    it('cursed sword and plain amulet base 160 plus curse 50 premium 231', () => check('cursed sword and plain amulet base 160 plus curse 50 premium 231'));
    it('enchanted sword and plain amulet premium 211 item scoped surcharge', () => check('enchanted sword and plain amulet premium 211 item scoped surcharge'));
    it('cursed enchantment 5 sword both surcharges premium 195', () => check('cursed enchantment 5 sword both surcharges premium 195'));
    it('enchantment 4 plain sword premium 115', () => check('enchantment 4 plain sword premium 115'));
    it('enchantment 4 cursed sword premium 165', () => check('enchantment 4 cursed sword premium 165'));
    it('1 year no loyalty premium 115', () => check('1 year no loyalty premium 115'));
    it('second quote new plain sword still assessment premium 100', () => check('second quote new plain sword still assessment premium 100'));
    it('rune damage 200 pays 100 remaining 400', () => check('rune damage 200 pays 100 remaining 400'));
    it('dragon enchantment 9 damage 1000 pays 400', () => check('dragon enchantment 9 damage 1000 pays 400'));
    it('dragon enchantment 5 damage 800 pays 700', () => check('dragon enchantment 5 damage 800 pays 700'));
    it('steel enchantment 9 damage 1000 pays 400', () => check('steel enchantment 9 damage 1000 pays 400'));
    it('two swords insurance sum 2000 cap 4000', () => check('two swords insurance sum 2000 cap 4000'));
    it('two sword damages each own deductible pay 800 remaining 3200', () => check('two sword damages each own deductible pay 800 remaining 3200'));
    it('sword amulet insurance sum 1600 cap 3200', () => check('sword amulet insurance sum 1600 cap 3200'));
    it('cursed sword premium 165 cap unchanged 2000', () => check('cursed sword premium 165 cap unchanged 2000'));
    it('sword 3 runes insurance sum 1750 cap 3500', () => check('sword 3 runes insurance sum 1750 cap 3500'));
    it('amulet insurance value 600 cap 1200', () => check('amulet insurance value 600 cap 1200'));
    it('staff insurance value 800 cap 1600', () => check('staff insurance value 800 cap 1600'));
    it('potion insurance value 400 cap 800', () => check('potion insurance value 400 cap 800'));
    it('moonstone insurance value 250 cap 500', () => check('moonstone insurance value 250 cap 500'));
    it('unknown damage type rejects via CLI stderr', () => check('unknown damage type rejects via CLI stderr'));
    it('damage below deductible pays zero never negative', () => check('damage below deductible pays zero never negative'));
    it('schema CLI example silver amulet at 5 years premium 59 payout 100 cap 1100', () => check('schema CLI example silver amulet at 5 years premium 59 payout 100 cap 1100'));
    it('policy references step index after intervening claim', () => check('policy references step index after intervening claim'));
    it('independent policies retain independent caps', () => check('independent policies retain independent caps'));
    it('moonstone single base 25 premium 33', () => check('moonstone single base 25 premium 33'));
    it('empty scenario results remain empty', () => check('empty scenario results remain empty'));
  });
});
