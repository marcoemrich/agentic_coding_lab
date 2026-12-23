import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { run } from './office.ts';

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  const input = JSON.stringify({ customer: { yearsWithMHPCO }, steps });
  return spawnSync("./claim-office", [], { input, encoding: "utf8" });
}

function expectRejection(...steps: unknown[]) {
  const result = cli(steps);
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

const sword = { type: 'sword' };
const amulet = { type: 'amulet' };
const staff = { type: 'staff' };
const potion = { type: 'potion' };
const rune = { type: 'rune' };
const moonstone = { type: 'moonstone' };

function results(steps: Parameters<typeof run>[0]['steps'], yearsWithMHPCO = 0) {
  const scenario = { customer: { yearsWithMHPCO }, steps };
  return run(scenario).results;
}

function quote(...items: {type: string, enchantment?: number, material?: string, cursed?: boolean}[]) {
  return { op: "quote" as const, items };
}

function claim(policy: number, ...entries: [string, number][]) {
  const damages = entries.map(([itemType, amount]) => ({ itemType, amount }));
  return { op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages } };
}

function swordPayout(material: string, enchantment: number, amount: number) {
  return results([quote({ ...sword, material, enchantment }), claim(0, ['sword', amount])])[1];
}

describe('claim-office', () => {
  it('empty quote costs only 5', () => {
    expect(JSON.parse(cli([quote()]).stdout)).toEqual({ results: [{ premium: 5 }] });
  });
  it('first quote of one of each type: 100+60+80+40+25+25 plus 10% and fee = 368', () => {
    expect(results([quote(sword, amulet, staff, potion, rune, moonstone)])).toEqual([{ premium: 368 }]);
  });
  it('single rune rounds 32.5 to 33', () => {
    expect(results([quote(rune)])).toEqual([{ premium: 33 }]);
  });
  it('three runes cost 60 base, 71 total', () => {
    expect(results([quote(rune, rune, rune)])).toEqual([{ premium: 71 }]);
  });
  it('cursed level 4 sword and plain amulet: 160 base + 50 risk = 210 before assessment, 231 total', () => {
    expect(results([quote({ ...sword, cursed: true, enchantment: 4 }, amulet)])).toEqual([{ premium: 231 }]);
  });
  it('level 5 sword and amulet: only sword adds 30, total 211', () => {
    expect(results([quote({ ...sword, enchantment: 5 }, amulet)])).toEqual([{ premium: 211 }]);
  });
  it('exactly two years discounts both sword and amulet by 20%, total 149', () => {
    expect(results([quote(sword, amulet)], 2)).toEqual([{ premium: 149 }]);
  });
  it('second contract still pays assessment: loyal cursed level 7 sword costs 160 after 95', () => {
    expect(results([quote(sword), quote({ ...sword, material: "steel", cursed: true, enchantment: 7 })], 3)).toEqual([{ premium: 95 }, { premium: 160 }]);
  });
  it('broomstick quote exits nonzero with stderr and no results', () => {
    expectRejection(quote({ type: "broomstick" }));
  });
  it('steel level 3 sword damage 500 pays 400 leaving 1600', () => {
    expect(results([quote({ ...sword, material: "steel", enchantment: 3 }), claim(0, ["sword", 500])])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('dragon attack sword 500 and amulet 300 pays 600 from 3200 leaving 2600', () => {
    expect(results([quote(sword, amulet), claim(0, ['sword', 500], ['amulet', 300])])[1])
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('dragon sword level 8 damage 1000 pays 400', () => {
    expect(swordPayout('dragon', 8, 1000)).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('901 at level 9 rounds 350.5 down to 350', () => {
    expect(swordPayout('steel', 9, 901)).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('damage below deductible pays zero without offsetting another payout', () => {
    expect(results([quote(sword, amulet), claim(0, ['sword', 50], ['amulet', 300])])[1])
      .toEqual({ payout: 200, remainingCap: 3000 });
  });
  it('two 1500 sword claims pay 1400 then 600 leaving 600 then zero', () => {
    const damage = claim(0, ['sword', 1500]);
    expect(results([quote(sword), damage, damage])).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it('two sword damages on one sword reject whole claim: nonzero, stderr, no results', () => {
    expectRejection(quote(sword), claim(0, ['sword', 400], ['sword', 200]));
  });
  it('negative damage -200 exits nonzero with stderr', () => {
    expectRejection(quote(sword), claim(0, ['sword', -200]));
  });

  describe('validation', () => {
    it('uninsured amulet on sword policy exits nonzero with stderr', () => {
      expectRejection(quote(sword), claim(0, ['amulet', 200]));
    });
    it('quote at step 2 after claim has independent cap and follow-up discount, third quote also discounted', () => {
      expect(results([
        quote(sword), claim(0, ["sword", 500]), quote(amulet),
        claim(2, ["amulet", 300]), quote(sword), claim(0, ["sword", 500]),
      ])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 200, remainingCap: 1000 }, { premium: 100 }, { payout: 400, remainingCap: 1200 },
      ]);
    });
    it('sword 100 base costs 115 at level 4 and one year; value 1000 cap 2000', () => {
      expect(results([quote({ ...sword, enchantment: 4 }), claim(0)], 1))
        .toEqual([{ premium: 115 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('schema silver amulet level 2 at five years: 60 base costs 59, value 600, 200 pays 100 leaving 1100', () => {
      const policy = quote({ ...amulet, material: "silver", enchantment: 2, cursed: false });
      const report = claim(0, ["amulet", 200]);
      report.incident.cause = "fire";
      const response = cli([policy, report], 5);
      expect(response.status).toBe(0);
      expect(JSON.parse(response.stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      });
    });
    it('staff 80 base costs 93, value 800 cap 1600', () => {
      expect(results([quote(staff), claim(0)])).toEqual([{ premium: 93 }, { payout: 0, remainingCap: 1600 }]);
    });
    it('potion 40 base costs 49, value 400 cap 800', () => {
      expect(results([quote(potion), claim(0)])).toEqual([{ premium: 49 }, { payout: 0, remainingCap: 800 }]);
    });
    it('moonstone 25 base costs 33, value 250 cap 500', () => {
      expect(results([quote(moonstone), claim(0)])).toEqual([{ premium: 33 }, { payout: 0, remainingCap: 500 }]);
    });
    it('rune value 250 damage 200 pays 100 leaving 400', () => {
      expect(results([quote(rune), claim(0, ['rune', 200])])[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it('two runes base 50 cost 60', () => {
      expect(results([quote(rune, rune)])).toEqual([{ premium: 60 }]);
    });
    it('four runes base 100 cost 115', () => {
      expect(results([quote(rune, rune, rune, rune)])).toEqual([{ premium: 115 }]);
    });
    it('seven runes base 175 round 197.5 to 198', () => {
      expect(results([quote(rune, rune, rune, rune, rune, rune, rune)])).toEqual([{ premium: 198 }]);
    });
    it('two runes and moonstone base 75 cost 88', () => {
      expect(results([quote(rune, rune, moonstone)])).toEqual([{ premium: 88 }]);
    });
    it('three runes and three moonstones base 120 cost 137', () => {
      expect(results([quote(rune, rune, rune, moonstone, moonstone, moonstone)])).toEqual([{ premium: 137 }]);
    });
    it('newcomer cursed steel sword level 3 costs 165, cap stays 2000', () => {
      const policy = quote({ ...sword, material: 'steel', enchantment: 3, cursed: true });
      expect(results([policy, claim(0)])).toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('cursed sword exactly level 5 costs 195', () => {
      expect(results([quote({ ...sword, enchantment: 5, cursed: true })])).toEqual([{ premium: 195 }]);
    });
    it('dragon level 9 damage 1000 pays 400', () => {
      expect(swordPayout('dragon', 9, 1000)).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('dragon level 5 damage 800 pays 700', () => {
      expect(swordPayout('dragon', 5, 800)).toEqual({ payout: 700, remainingCap: 1300 });
    });
    it('steel level 9 damage 1000 pays 400', () => {
      expect(swordPayout('steel', 9, 1000)).toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('two swords value 2000 cap 4000, two 901 damages at level 8 pay 701 together', () => {
      const enchanted = { ...sword, enchantment: 8 };
      const attack = claim(0, ['sword', 901], ['sword', 901]);
      expect(results([quote(enchanted, enchanted), attack])[1]).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('sword and three runes value 1750 cap 3500 despite discounted premium 181', () => {
      expect(results([quote(sword, rune, rune, rune), claim(0)]))
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it('unknown broomstick damage exits nonzero with stderr', () => {
      expectRejection(quote(sword), claim(0, ['broomstick', 200]));
    });
  });
});
