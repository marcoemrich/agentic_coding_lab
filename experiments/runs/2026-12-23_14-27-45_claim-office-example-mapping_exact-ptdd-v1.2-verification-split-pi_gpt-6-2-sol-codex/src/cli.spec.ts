import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function run(steps: object[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: 'utf8',
  });
}

const q = (...items: (string | object)[]) => ({
  op: 'quote', items: items.map(item => typeof item === 'string' ? { type: item } : item),
});
const p = (premium: number) => ({ premium });

const c = (policy: number, ...damages: [string, number][]) => ({
  op: 'claim', policy, incident: {
    cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })),
  },
});
const paid = (payout: number, remainingCap: number) => ({ payout, remainingCap });

function check(steps: object[], results: object[], years = 0) {
  const result = run(steps, years);
  expect(result.status, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toEqual({ results });
}

function reject(steps: object[]) {
  const result = run(steps);
  expect(result.status).toBeTypeOf('number');
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

describe('claim-office', () => {
  it('01 empty quote charges 5 G', () => check([q()], [p(5)]));
  it('02 plain sword costs 115 G including first assessment', () => check([q("sword")], [p(115)]));
  it('03 unknown quote item exits nonzero with stderr and no stdout', () => reject([q("broomstick")]));
  it('04 exactly 3 runes cost 71 G including assessment and fee', () => check([q("rune", "rune", "rune")], [p(71)]));
  it('07 newcomer cursed steel sword at enchantment 3 costs 165 G', () => check([q({ type: "sword", material: "steel", enchantment: 3, cursed: true })], [p(165)]));
  it('08 cursed steel sword at enchantment 5 costs 195 G', () => check([q({ type: "sword", enchantment: 5, cursed: true })], [p(195)]));
  it('09 exactly two years earns loyalty: sword costs 95 G', () => check([q("sword")], [p(95)], 2));
  it('10 second sword quote costs 100 G including assessment', () => check([q("sword"), q("sword")], [p(115), p(100)]));
  it('11 regular steel sword damage of 500 G pays 400 G, leaving 1600 G', () => check([q({ type: "sword", material: "steel", enchantment: 3 }), c(0, ["sword", 500])], [p(115), paid(400, 1600)]));
  it('12 dragon sword at enchantment 8 pays 400 G on 1000 G damage', () => check([q({ type: "sword", material: "dragon", enchantment: 8 }), c(0, ["sword", 1000])], [p(145), paid(400, 1600)]));
  it('13 reimbursement fractions combine before rounding payout to 701 G', () => {
    const enchanted = { type: 'sword', enchantment: 9 };
    check([q(enchanted, enchanted, enchanted), c(0, ['sword', 601], ['sword', 601], ['sword', 801])],
      [p(425), paid(701, 5299)]);
  });
  it('14 successive sword claims pay 1400 G and 600 G then 0 G', () => check([q("sword"), c(0, ["sword", 1500]), c(0, ["sword", 1500]), c(0, ["sword", 1500])], [p(115), paid(1400, 600), paid(600, 0), paid(0, 0)]));
  it('15 damage below the deductible pays 0 G', () => check([q("sword"), c(0, ["sword", 50])], [p(115), paid(0, 2000)]));
  it('16 unlisted amulet damage exits nonzero with stderr and no stdout', () => reject([q("sword"), c(0, ["amulet", 300])]));
  it('17 duplicate sword damage on a single sword rejects the entire scenario', () => reject([q("sword"), c(0, ["sword", 500], ["sword", 300])]));
  it('18 negative damage exits nonzero with stderr and no stdout', () => reject([q("sword"), c(0, ["sword", -200])]));

  describe('validation', () => {
    it('05 four runes cost 115 G with no block', () => check([q("rune", "rune", "rune", "rune")], [p(115)]));
    it('06 two runes and a moonstone cost 88 G without a block', () => check([q("rune", "rune", "moonstone")], [p(88)]));
    it('19 two swords with different enchantments match repeated damages in order', () => check([q({ type: "sword", enchantment: 8 }, "sword"), c(0, ["sword", 1000], ["sword", 600])], [p(255), paid(900, 3100)]));
    it('20 two swords quoted on separate steps have independent caps', () => check([q("sword"), c(0, ["sword", 500]), q("sword"), c(2, ["sword", 300]), c(0, ["sword", 300])], [p(115), paid(400, 1600), p(100), paid(200, 1800), paid(200, 1400)]));
    it('plain amulet costs 71 G', () => check([q("amulet")], [p(71)]));
    it('plain staff costs 93 G', () => check([q("staff")], [p(93)]));
    it('plain potion costs 49 G', () => check([q("potion")], [p(49)]));
    it('two runes cost 60 G including assessment and fee', () => check([q("rune", "rune")], [p(60)]));
    it('seven runes cost 198 G after rounding 197.5 G up', () => check([q(...Array<string>(7).fill("rune"))], [p(198)]));
    it('three runes and three moonstones cost 137 G with two blocks', () => check([q("rune", "rune", "rune", "moonstone", "moonstone", "moonstone")], [p(137)]));
    it('cursed sword and plain amulet cost 231 G with item-only curse', () => check([q({ type: "sword", cursed: true }, "amulet")], [p(231)]));
    it('enchanted sword and plain amulet cost 211 G with item-only enchantment', () => check([q({ type: "sword", enchantment: 5 }, "amulet")], [p(211)]));
    it('cursed sword at enchantment 4 costs 165 G', () => check([q({ type: "sword", enchantment: 4, cursed: true })], [p(165)]));
    it('one year does not earn loyalty: sword costs 115 G', () => check([q("sword")], [p(115)], 1));
    it('third sword contract also costs 100 G', () => check([q("sword"), q("sword"), q("sword")], [p(115), p(100), p(100)]));
    it('loyal second contract with cursed enchanted sword costs 160 G', () => check([q("sword"), q({ type: "sword", material: "steel", cursed: true, enchantment: 7 })], [p(95), p(160)], 3));
    it('sword and amulet damage pays 600 G of 3200 G cap, leaving 2600 G', () => check([q("sword", "amulet"), c(0, ["sword", 500], ["amulet", 300])], [p(181), paid(600, 2600)]));
    it('rune damage of 200 G pays 100 G and leaves 400 G', () => check([q("rune"), c(0, ["rune", 200])], [p(33), paid(100, 400)]));
    it('moonstone damage of 200 G pays 100 G and leaves 400 G', () => check([q("moonstone"), c(0, ["moonstone", 200])], [p(33), paid(100, 400)]));
    it('staff cap is 1600 G', () => check([q("staff"), c(0, ["staff", 100])], [p(93), paid(0, 1600)]));
    it('potion cap is 800 G', () => check([q("potion"), c(0, ["potion", 100])], [p(49), paid(0, 800)]));
    it('dragon sword at enchantment 9 pays 400 G on 1000 G damage', () => check([q({ type: "sword", material: "dragon", enchantment: 9 }), c(0, ["sword", 1000])], [p(145), paid(400, 1600)]));
    it('dragon sword at enchantment 5 pays 700 G on 800 G damage', () => check([q({ type: "sword", material: "dragon", enchantment: 5 }), c(0, ["sword", 800])], [p(145), paid(700, 1300)]));
    it('steel sword at enchantment 9 pays 400 G on 1000 G damage', () => check([q({ type: "sword", material: "steel", enchantment: 9 }), c(0, ["sword", 1000])], [p(145), paid(400, 1600)]));
    it('cursed sword premium is 165 G but payout cap stays 2000 G', () => check([q({ type: "sword", cursed: true }), c(0, ["sword", 100])], [p(165), paid(0, 2000)]));
    it('sword with three runes has a cap of 3500 G despite block pricing', () => check([q("sword", "rune", "rune", "rune"), c(0, ["sword", 100])], [p(181), paid(0, 3500)]));
    it('single fractional payout of 350.5 G rounds to 350 G', () => check([q({ type: "sword", enchantment: 8 }), c(0, ["sword", 901])], [p(145), paid(350, 1650)]));
    it('unknown broomstick damage exits nonzero with stderr and no stdout', () => reject([q("sword"), c(0, ["broomstick", 200])]));
    it('schema example yields premium 59 G and payout 100 G with 1100 G left', () => check([q({ type: "amulet", material: "silver", enchantment: 2, cursed: false }), c(0, ["amulet", 200])], [p(59), paid(100, 1100)], 5));
  });
});
