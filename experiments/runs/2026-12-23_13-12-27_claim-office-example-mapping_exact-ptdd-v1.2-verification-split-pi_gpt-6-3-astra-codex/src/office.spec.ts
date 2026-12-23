import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

import { issuePolicy, type Damage } from './policy.js';
import { run } from './scenario.js';
import { premium, type Item } from './office.js';

const settle = (items: Item[], damages: Damage[]) => issuePolicy(items).claim(damages);
const damage = (amount: number, itemType = 'sword') => ({ itemType, amount });
const claim = (policy: number, ...damages: Damage[]) => ({
  op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages },
});
const quote = (...items: Item[]) => ({ op: 'quote' as const, items });
const customer = { yearsWithMHPCO: 0 };
const moonstone = { type: 'moonstone' };
const rune = { type: 'rune' };
const amulet = { type: 'amulet' };
const sword = { type: 'sword' };

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8',
  });
}

function expectRejected(steps: unknown[]) {
  const result = cli(steps);
  expect(result.status).toBeGreaterThan(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

const dragon = (enchantment: number) => ({ ...sword, material: 'dragon', enchantment });

describe('Claim office', () => {
  it('empty quote costs only 5', () => {
    expect(premium([])).toBe(5);
  });
  it('first sword costs 115 including assessment', () => {
    expect(premium([sword])).toBe(115);
  });
  it('main price list: sword 115, amulet 71, staff 93, potion 49', () => {
    const prices = ['sword', 'amulet', 'staff', 'potion'].map(type => premium([{ type }]));
    expect(prices).toEqual([115, 71, 93, 49]);
  });
  it('two runes base 50 cost 60', () => {
    expect(premium([rune, rune])).toBe(60);
  });
  it('seven runes base 175 round 197.5 to 198', () => {
    expect(premium(Array(7).fill(rune))).toBe(198);
  });
  it('three runes base 60 cost 71', () => {
    expect(premium([rune, rune, rune])).toBe(71);
  });
  it('two runes and one moonstone base 75 cost 88', () => {
    expect(premium([rune, rune, moonstone])).toBe(88);
  });
  it('newcomer cursed steel sword level 3 costs 165', () => {
    expect(premium([{ ...sword, material: 'steel', enchantment: 3, cursed: true }])).toBe(165);
  });
  it('level 5 sword costs 145', () => {
    expect(premium([{ ...sword, enchantment: 5 }])).toBe(145);
  });
  it('exactly two years drops sword to 95', () => {
    expect(premium([sword], 2)).toBe(95);
  });
  it('second contract sword retains assessment and costs 100', () => {
    expect(run({ customer, steps: [quote(sword), quote(sword)] }).results)
      .toEqual([{ premium: 115 }, { premium: 100 }]);
  });
  it('CLI broomstick exits nonzero with stderr and no results', () => {
    expectRejected([quote({ type: 'broomstick' })]);
  });
  it('steel sword level 3 damage 500 pays 400 leaving 1600', () => {
    const steel = { ...sword, material: 'steel', enchantment: 3 };
    expect(settle([steel], [damage(500)])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('insurance sums 1000,600,800,400,250,250 give caps 2000,1200,1600,800,500,500', () => {
    const types = ['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'];
    const caps = types.map(type => settle([{ type }], [damage(100, type)]).remainingCap);
    expect(caps).toEqual([2000, 1200, 1600, 800, 500, 500]);
  });
  it('sword 500 and amulet 300 pay 600 from cap 3200', () => {
    expect(settle([sword, amulet], [damage(500), damage(300, 'amulet')]))
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('damage below deductible pays zero leaving 2000', () => {
    expect(settle([sword], [damage(50)])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('dragon sword level 8 damage 1000 pays 400', () => {
    expect(settle([dragon(8)], [damage(1000)]).payout).toBe(400);
  });
  it('level 9 damage 901 rounds 350.5 down to 350', () => {
    expect(settle([dragon(9)], [damage(901)])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('two successive sword damages 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim(0, damage(1500));
    expect(run({ customer, steps: [quote(sword), loss, loss] }).results).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it('CLI rejects uninsured amulet with nonzero exit and stderr', () => {
    expectRejected([quote(sword), claim(0, damage(200, 'amulet'))]);
  });
  it('CLI rejects two sword damages on one sword with nonzero exit and stderr', () => {
    expectRejected([quote(sword), claim(0, damage(500), damage(300))]);
  });
  it('CLI rejects negative damage -200 with nonzero exit and stderr', () => {
    expectRejected([quote(sword), claim(0, damage(-200))]);
  });

  describe('validation', () => {
    it('quote at step 2 has independent cap 1200 while first retains 1600', () => {
      const steps = [quote(sword), claim(0, damage(500)), quote(amulet),
        claim(2, damage(100, 'amulet')), claim(0, damage(100))];
      expect(run({ customer, steps }).results).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 0, remainingCap: 1200 }, { payout: 0, remainingCap: 1600 },
      ]);
    });
    it('two swords level 8 damage 901 each pay 701 leaving 3299', () => {
      expect(settle([dragon(8), dragon(8)], [damage(901), damage(901)]))
        .toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('four runes base 100 cost 115', () => {
      expect(premium([rune, rune, rune, rune])).toBe(115);
    });
    it('three moonstones base 60 cost 71', () => {
      expect(premium([moonstone, moonstone, moonstone])).toBe(71);
    });
    it('two separate triples base 120 cost 137', () => {
      expect(premium([rune, moonstone, rune, moonstone, rune, moonstone])).toBe(137);
    });
    it('cursed sword and plain amulet base 160 plus 50 cost 231', () => {
      expect(premium([{ ...sword, cursed: true }, amulet])).toBe(231);
    });
    it('level 5 sword and plain amulet cost 211', () => {
      expect(premium([{ ...sword, enchantment: 5 }, amulet])).toBe(211);
    });
    it('cursed level 5 sword costs 195', () => {
      expect(premium([{ ...sword, cursed: true, enchantment: 5 }])).toBe(195);
    });
    it('level 4 at one year costs 115', () => {
      expect(premium([{ ...sword, enchantment: 4 }], 1)).toBe(115);
    });
    it('cursed level 4 costs 165', () => {
      expect(premium([{ ...sword, enchantment: 4, cursed: true }])).toBe(165);
    });
    it('three years second cursed steel sword level 7 costs 160', () => {
      const steps = [quote(amulet), quote({ ...sword, material: 'steel', cursed: true, enchantment: 7 })];
      expect(run({ customer: { yearsWithMHPCO: 3 }, steps }).results[1]).toEqual({ premium: 160 });
    });
    it('third contract two single components base 50 round 52.5 to 53', () => {
      const steps = [quote(sword), quote(amulet), quote(rune, moonstone)];
      expect(run({ customer, steps }).results[2]).toEqual({ premium: 53 });
    });
    it('rune damage 200 pays 100 leaving 400', () => {
      expect(settle([rune], [damage(200, 'rune')])).toEqual({ payout: 100, remainingCap: 400 });
    });
    it('dragon sword level 9 damage 1000 pays 400', () => {
      expect(settle([dragon(9)], [damage(1000)]).payout).toBe(400);
    });
    it('dragon sword level 5 damage 800 pays 700', () => {
      expect(settle([dragon(5)], [damage(800)]).payout).toBe(700);
    });
    it('steel sword level 9 damage 1000 pays 400', () => {
      const steel = { ...sword, material: 'steel', enchantment: 9 };
      expect(settle([steel], [damage(1000)]).payout).toBe(400);
    });
    it('level 7 damage 500 pays 400', () => {
      expect(settle([{ ...sword, enchantment: 7 }], [damage(500)]).payout).toBe(400);
    });
    it('two swords sum 2000 cap 4000 take separate deductibles paying 600', () => {
      const steps = [quote(sword, sword), claim(0, damage(500), damage(300))];
      expect(run({ customer, steps }).results[1]).toEqual({ payout: 600, remainingCap: 3400 });
    });
    it('cursed sword premium 165 still has cap 2000', () => {
      const steps = [quote({ ...sword, cursed: true }), claim(0, damage(100))];
      expect(run({ customer, steps }).results)
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('sword and three runes sum 1750 cap 3500', () => {
      const steps = [quote(sword, rune, rune, rune), claim(0, damage(100))];
      expect(run({ customer, steps }).results)
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it('exhausted cap pays zero', () => {
      const policy = issuePolicy([sword]);
      policy.claim([damage(2100)]);
      expect(policy.claim([damage(500)])).toEqual({ payout: 0, remainingCap: 0 });
    });
    it('CLI unknown damage type exits nonzero with stderr', () => {
      expectRejected([quote(sword), claim(0, damage(200, 'broomstick'))]);
    });
    it('CLI schema example returns premium 59 then payout 100 and remainingCap 1100', () => {
      const result = cli([
        quote({ ...amulet, material: 'silver', enchantment: 2, cursed: false }),
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage(200, 'amulet')] } },
      ], 5);
      expect(result.status).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      });
    });
  });
});
