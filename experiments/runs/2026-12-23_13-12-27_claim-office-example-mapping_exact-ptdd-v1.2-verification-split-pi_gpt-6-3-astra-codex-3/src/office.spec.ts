import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { run, type Item } from './office.js';

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  const input = JSON.stringify({customer: {yearsWithMHPCO}, steps});
  return spawnSync('./claim-office', [], {input, encoding: 'utf8'});
}

function expectRejected(...steps: unknown[]) {
  const result = cli(steps);
  expect(result.status).toBeGreaterThan(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

const moonstone = {type: 'moonstone'};
const rune = {type: 'rune'};
const amulet = {type: 'amulet'};
const sword = {type: 'sword', material: 'steel', enchantment: 3};
const dragonSword = {...sword, material: 'dragon', enchantment: 8};
const quote = (...items: Item[]) => ({op: 'quote' as const, items});
const damage = (itemType: string, amount: number) => ({itemType, amount});
const claim = (...damages: ReturnType<typeof damage>[]) => ({
  op: 'claim' as const, policy: 0, incident: {cause: 'dragon attack', damages}
});
function expectCoverage(items: Parameters<typeof quote>, amount: number, premium: number, remainingCap: number) {
  expect(run([quote(...items), claim(damage(items[0].type, amount))])).toEqual([
    {premium}, {payout: amount - 100, remainingCap}
  ]);
}

describe('claim office', () => {
  it('empty quote costs only 5', () => {
    expect(run([quote()])).toEqual([{premium: 5}]);
  });
  it('steel sword level 3: base 100 costs 115, damage 500 pays 400 leaving 1600', () => {
    expectCoverage([sword], 500, 115, 1600);
  });
  it('amulet base 60 costs 71, damage 300 pays 200 leaving 1000', () => {
    expectCoverage([amulet], 300, 71, 1000);
  });
  it('staff base 80 costs 93, damage 200 pays 100 leaving 1500', () => {
    expectCoverage([{type: 'staff'}], 200, 93, 1500);
  });
  it('potion base 40 costs 49, damage 200 pays 100 leaving 700', () => {
    expectCoverage([{type: 'potion'}], 200, 49, 700);
  });
  it('two runes base 50 cost 60, damage 200 pays 100 leaving 900', () => {
    expectCoverage([rune, rune], 200, 60, 900);
  });
  it('moonstone base 25 costs 33 rounded up, damage 200 pays 100 leaving 400', () => {
    expectCoverage([moonstone], 200, 33, 400);
  });
  it('three runes base 60 cost 71', () => {
    expect(run([quote(rune, rune, rune)])).toEqual([{premium: 71}]);
  });
  it('newcomer cursed steel sword level 3 costs 165, cap 2000', () => {
    expectCoverage([{...sword, cursed: true}], 100, 165, 2000);
  });
  it('level 5 sword adds 30 only on sword alongside amulet: 211', () => {
    expect(run([quote({...sword, enchantment: 5}, amulet)])).toEqual([{premium: 211}]);
  });
  it('two years discount on sword and amulet gives 149', () => {
    expect(run([quote(sword, amulet)], 2)).toEqual([{premium: 149}]);
  });
  it('three years second quote cursed steel sword level 7 costs 160 after first sword 95', () => {
    expect(run([quote(sword), quote({...sword, cursed: true, enchantment: 7})], 3))
      .toEqual([{premium: 95}, {premium: 160}]);
  });
  it('dragon attack sword 500 and amulet 300 pays 600 leaving 2600 of 3200', () => {
    expect(run([quote(sword, amulet), claim(damage('sword', 500), damage('amulet', 300))]))
      .toEqual([{premium: 181}, {payout: 600, remainingCap: 2600}]);
  });
  it('damage 50 pays zero leaving sword cap 2000', () => {
    expect(run([quote(sword), claim(damage('sword', 50))])[1]).toEqual({payout: 0, remainingCap: 2000});
  });
  it('dragon sword level 8 damage 1000 pays 400 leaving 1600', () => {
    expect(run([quote(dragonSword), claim(damage('sword', 1000))])[1])
      .toEqual({payout: 400, remainingCap: 1600});
  });
  it('level 9 damage 901 rounds 350.5 down to 350 leaving 1650', () => {
    expect(run([quote({...sword, enchantment: 9}), claim(damage('sword', 901))])[1])
      .toEqual({payout: 350, remainingCap: 1650});
  });
  it('two sword claims of 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const incident = claim(damage('sword', 1500));
    expect(run([quote(sword), incident, incident])).toEqual([
      {premium: 115}, {payout: 1400, remainingCap: 600}, {payout: 600, remainingCap: 0}
    ]);
  });
  it('broomstick quote exits nonzero with stderr and no stdout', () => {
    expectRejected(quote({type: 'broomstick'}));
  });
  it('uninsured amulet exits nonzero with stderr and no results', () => {
    expectRejected(quote(sword), claim(damage('amulet', 300)));
  });
  it('two damages on one sword reject whole claim nonzero with stderr and no results', () => {
    expectRejected(quote(sword), claim(damage('sword', 500), damage('sword', 300)));
  });
  it('negative damage -200 exits nonzero with stderr and no results', () => {
    expectRejected(quote(sword), claim(damage('sword', -200)));
  });

  describe('validation', () => {
    it('four runes base 100 cost 115', () => {
      expect(run([quote(rune, rune, rune, rune)])).toEqual([{premium: 115}]);
    });
    it('seven runes base 175 round 197.5 up to 198', () => {
      expect(run([quote(...Array(7).fill(rune))])).toEqual([{premium: 198}]);
    });
    it('two runes and moonstone base 75 cost 88', () => {
      expect(run([quote(rune, rune, moonstone)])).toEqual([{premium: 88}]);
    });
    it('three of each component base 120 cost 137', () => {
      expect(run([quote(rune, moonstone, rune, moonstone, rune, moonstone)])).toEqual([{premium: 137}]);
    });
    it('cursed sword and plain amulet base 160 plus 50 reach 210 before assessment and fee: 231', () => {
      expect(run([quote({...sword, cursed: true}, amulet)])).toEqual([{premium: 231}]);
    });
    it('one year plain level 4 sword costs 115', () => {
      expect(run([quote({...sword, enchantment: 4})], 1)).toEqual([{premium: 115}]);
    });
    it('cursed level 4 sword costs 165', () => {
      expect(run([quote({...sword, enchantment: 4, cursed: true})])).toEqual([{premium: 165}]);
    });
    it('cursed level 5 sword costs 195', () => {
      expect(run([quote({...sword, enchantment: 5, cursed: true})])).toEqual([{premium: 195}]);
    });
    it('level 9 dragon sword damage 1000 pays 400', () => {
      expect(run([quote({...dragonSword, enchantment: 9}), claim(damage('sword', 1000))])[1])
        .toEqual({payout: 400, remainingCap: 1600});
    });
    it('level 5 dragon sword damage 800 pays 700', () => {
      expect(run([quote({...dragonSword, enchantment: 5}), claim(damage('sword', 800))])[1])
        .toEqual({payout: 700, remainingCap: 1300});
    });
    it('level 9 steel sword damage 1000 pays 400', () => {
      expect(run([quote({...sword, enchantment: 9}), claim(damage('sword', 1000))])[1])
        .toEqual({payout: 400, remainingCap: 1600});
    });
    it('two swords cap 4000, damages 500 and 300 pay 600 leaving 3400', () => {
      expect(run([quote(sword, sword), claim(damage('sword', 500), damage('sword', 300))]))
        .toEqual([{premium: 225}, {payout: 600, remainingCap: 3400}]);
    });
    it('sword and three runes retain sum 1750 cap 3500', () => {
      expectCoverage([sword, rune, rune, rune], 100, 181, 3500);
    });
    it('two level 8 damages of 901 keep fractions until total payout 701', () => {
      const incident = claim(damage('sword', 901), damage('sword', 901));
      expect(run([quote(dragonSword, dragonSword), incident])[1]).toEqual({payout: 701, remainingCap: 3299});
    });
    it('policy at step 2 has independent cap 1200 after claim on step 0', () => {
      const swordClaim = claim(damage('sword', 1500));
      const amuletClaim = {...claim(damage('amulet', 100)), policy: 2};
      expect(run([quote(sword), swordClaim, quote(amulet), amuletClaim, swordClaim])).toEqual([
        {premium: 115}, {payout: 1400, remainingCap: 600}, {premium: 62},
        {payout: 0, remainingCap: 1200}, {payout: 600, remainingCap: 0}
      ]);
    });
    it('unknown damage type exits nonzero with stderr and no results', () => {
      expectRejected(quote(sword), claim(damage('broomstick', 500)));
    });
    it('CLI schema: five years silver amulet level 2 costs 59, fire 200 pays 100 leaving 1100', () => {
      const result = cli([
        quote({...amulet, material: 'silver', enchantment: 2, cursed: false}),
        {op: 'claim', policy: 0, incident: {cause: 'fire', damages: [damage('amulet', 200)]}}
      ], 5);
      expect(result.status).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({
        results: [{premium: 59}, {payout: 100, remainingCap: 1100}]
      });
    });
  });
});
