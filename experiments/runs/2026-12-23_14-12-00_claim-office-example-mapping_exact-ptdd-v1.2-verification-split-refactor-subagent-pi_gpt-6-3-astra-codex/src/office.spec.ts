import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';

function run(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8'
  });
}

function check(steps: unknown[], results: unknown[], years = 0) {
  const response = run(steps, years);
  expect(response.status, response.stderr).toBe(0);
  expect(JSON.parse(response.stdout)).toEqual({ results });
}

function reject(...steps: unknown[]) {
  const response = run(steps);
  expect(response.status).not.toBe(0);
  expect(response.stderr.trim()).not.toBe('');
  expect(response.stdout.trim()).toBe('');
}

const hit = (itemType: string, amount: number) => ({ itemType, amount });
const claim = (policy: number, ...damages: ReturnType<typeof hit>[]) => ({
  op: 'claim', policy, incident: { cause: 'dragon attack', damages }
});
const paid = (payout: number, remainingCap: number) => ({ payout, remainingCap });
const quote = (...items: unknown[]) => ({ op: 'quote', items });

const sword = { type: 'sword', material: 'steel' };
const dragon = { ...sword, material: 'dragon' };
const cursed = { ...sword, cursed: true };
const amulet = { type: 'amulet' };
const rune = { type: 'rune' };
const price = (premium: number, ...items: unknown[]) => check([quote(...items)], [{ premium }]);

describe('claim-office', () => {
  it('empty quote costs 5', () => check([quote()], [{ premium: 5 }]));
  it('first quotes for sword, amulet, staff, potion, rune, moonstone cost 115,71,93,49,33,33', () => {
    for (const [type, premium] of Object.entries({ sword: 115, amulet: 71, staff: 93, potion: 49, rune: 33, moonstone: 33 })) {
      check([quote({ type })], [{ premium }]);
    }
  });
  it('two runes base 50 cost 60', () => price(60, rune, rune));
  it('three runes base 60 cost 71', () => price(71, rune, rune, rune));
  it('cursed sword and plain amulet base 160 plus 50 cost 231', () => price(231, cursed, amulet));
  it('enchanted 5 sword with amulet adds only 30 costing 211', () => price(211, { ...sword, enchantment: 5 }, amulet));
  it('two years discount on sword costs 95', () => check([quote(sword)], [{ premium: 95 }], 2));
  it('second sword quote costs 100 after 115', () => check([quote(sword), quote(sword)], [{ premium: 115 }, { premium: 100 }]));
  it('broomstick exits nonzero with stderr and no results', () => reject(quote({ type: 'broomstick' })));
  it('steel sword level 3 damage 500 pays 400 leaving 1600', () => {
    check([quote({ ...sword, enchantment: 3 }), claim(0, hit('sword', 500))], [{ premium: 115 }, paid(400, 1600)]);
  });
  it('catalogue claims on six types for 200 pay 100 leaving 1900,1100,1500,700,400,400', () => {
    const cases = { sword: [115, 1900], amulet: [71, 1100], staff: [93, 1500], potion: [49, 700], rune: [33, 400], moonstone: [33, 400] };
    for (const [type, [premium, remaining]] of Object.entries(cases)) {
      check([quote({ type }), claim(0, hit(type, 200))], [{ premium }, paid(100, remaining)]);
    }
  });
  it('sword 500 and amulet 300 pay 600 leaving 2600 of 3200', () => {
    check([quote(sword, amulet), claim(0, hit('sword', 500), hit('amulet', 300))], [{ premium: 181 }, paid(600, 2600)]);
  });
  it('below deductible damage 50 pays zero leaving 2000', () => {
    check([quote(sword), claim(0, hit('sword', 50))], [{ premium: 115 }, paid(0, 2000)]);
  });
  it('dragon sword level 8 damage 1000 pays 400', () => {
    check([quote({ ...dragon, enchantment: 8 }), claim(0, hit('sword', 1000))], [{ premium: 145 }, paid(400, 1600)]);
  });
  it('level 9 damage 901 rounds 350.5 down to 350', () => {
    check([quote({ ...sword, enchantment: 9 }), claim(0, hit('sword', 901))], [{ premium: 145 }, paid(350, 1650)]);
  });
  it('two sword claims of 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim(0, hit('sword', 1500));
    check([quote(sword), loss, loss], [{ premium: 115 }, paid(1400, 600), paid(600, 0)]);
  });
  it('one sword cannot cover two sword damages: nonzero stderr no results', () => {
    reject(quote(sword), claim(0, hit('sword', 500), hit('sword', 300)));
  });
  it('negative damage -200 exits nonzero with stderr', () => reject(quote(sword), claim(0, hit('sword', -200))));

  describe('validation', () => {
    it('policy at step 2 after claim has separate cap: potion pays 100 leaving 700', () => {
      check([quote(sword), claim(0, hit('sword', 500)), quote({ type: 'potion' }), claim(2, hit('potion', 200))],
        [{ premium: 115 }, paid(400, 1600), { premium: 43 }, paid(100, 700)]);
    });
    it('four runes base 100 cost 115', () => price(115, rune, rune, rune, rune));
    it('seven runes base 175 round 197.5 to 198', () => price(198, ...Array(7).fill(rune)));
    const moonstone = { type: 'moonstone' };
    it('two runes and moonstone base 75 cost 88', () => price(88, rune, rune, moonstone));
    it('three each rune and moonstone base 120 cost 137', () => price(137, rune, rune, rune, moonstone, moonstone, moonstone));
    it('newcomer cursed steel sword level 3 costs 165 and cap stays 2000', () => {
      check([quote({ ...cursed, enchantment: 3 }), claim(0, hit('sword', 100))], [{ premium: 165 }, paid(0, 2000)]);
    });
    it('one year plain sword level 4 costs 115', () => check([quote({ ...sword, enchantment: 4 })], [{ premium: 115 }], 1));
    it('cursed level 4 sword costs 165', () => price(165, { ...cursed, enchantment: 4 }));
    it('cursed level 5 sword costs 195', () => price(195, { ...cursed, enchantment: 5 }));
    it('three years second cursed steel sword level 7 costs 160', () => {
      check([quote(amulet), quote({ ...cursed, enchantment: 7 })], [{ premium: 59 }, { premium: 160 }], 3);
    });
    it('third contract cursed sword and amulet with loyalty costs 175', () => {
      check([quote(sword), quote(sword), quote(cursed, amulet)], [{ premium: 95 }, { premium: 80 }, { premium: 175 }], 3);
    });
    it('dragon level 9 damage 1000 pays 400', () => {
      check([quote({ ...dragon, enchantment: 9 }), claim(0, hit('sword', 1000))], [{ premium: 145 }, paid(400, 1600)]);
    });
    it('dragon level 5 damage 800 pays 700', () => {
      check([quote({ ...dragon, enchantment: 5 }), claim(0, hit('sword', 800))], [{ premium: 145 }, paid(700, 1300)]);
    });
    it('steel level 9 damage 1000 pays 400', () => {
      check([quote({ ...sword, enchantment: 9 }), claim(0, hit('sword', 1000))], [{ premium: 145 }, paid(400, 1600)]);
    });
    it('two swords cap 4000 with separate hits 500 and 300 pay 600 leaving 3400', () => {
      check([quote(sword, sword), claim(0, hit('sword', 500), hit('sword', 300))], [{ premium: 225 }, paid(600, 3400)]);
    });
    it('sword and three runes cap 3500 after block pricing of 181', () => {
      check([quote(sword, rune, rune, rune), claim(0, hit('rune', 100))], [{ premium: 181 }, paid(0, 3500)]);
    });
    it('two half payouts of 350.5 together pay 701', () => {
      const enchanted = { ...sword, enchantment: 9 };
      check([quote(enchanted, enchanted), claim(0, hit('sword', 901), hit('sword', 901))], [{ premium: 285 }, paid(701, 3299)]);
    });
    it('uninsured amulet exits nonzero with stderr', () => reject(quote(sword), claim(0, hit('amulet', 200))));
    it('unknown damaged broomstick exits nonzero with stderr', () => reject(quote(sword), claim(0, hit('broomstick', 200))));
    it('schema silver amulet at five years costs 59 and fire pays 100 leaving 1100', () => {
      const silver = { ...amulet, material: 'silver', enchantment: 2, cursed: false };
      const fire = { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [hit('amulet', 200)] } };
      check([quote(silver), fire], [{ premium: 59 }, paid(100, 1100)], 5);
    });
  });
});
