import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runScenario } from './office.js';
import { catalogueBasePremium } from './catalogue.js';

type Item = Extract<Parameters<typeof runScenario>[0]['steps'][number], { op: 'quote' }>['items'][number];
const item = (type: string): Item => ({ type });
const quote = (...items: Item[]) => ({ op: 'quote' as const, items });
const damage = (itemType: string, amount: number) => ({ itemType, amount });
const claim = (policy: number, ...damages: ReturnType<typeof damage>[]) => ({
  op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages },
});
const settlement = (payout: number, remainingCap: number) => ({ payout, remainingCap });
const scenario = (yearsWithMHPCO: number, ...steps: Parameters<typeof runScenario>[0]['steps']) => ({
  customer: { yearsWithMHPCO }, steps,
});
const run = (years: number, ...steps: Parameters<typeof runScenario>[0]['steps']) => runScenario(scenario(years, ...steps)).results;
const copies = (type: string, count: number) => Array.from({ length: count }, () => item(type));

const cli = (input: Parameters<typeof runScenario>[0]) => spawnSync('./claim-office', [], {
  input: JSON.stringify(input), encoding: 'utf8',
});

function expectRejected(input: Parameters<typeof runScenario>[0]) {
  const result = cli(input);
  expect(result.status).toEqual(expect.any(Number));
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

describe('MHPCO claim office', () => {
  it('01 empty quote costs 5 G', () => {
    expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [] }] }))
      .toEqual({ results: [{ premium: 5 }] });
  });
  it('02 catalogue base premiums are sword 100, amulet 60, staff 80, potion 40, rune 25, moonstone 25 G', () => {
    expect(['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'].map(catalogueBasePremium))
      .toEqual([100, 60, 80, 40, 25, 25]);
  });
  it('03 three runes have a 60 G base (71 G quote)', () => {
    expect(run(0, quote(...copies('rune', 3)))).toEqual([{ premium: 71 }]);
  });
  it('04 two runes and a moonstone are not a block (88 G quote)', () => {
    expect(run(0, quote(...copies('rune', 2), item('moonstone')))).toEqual([{ premium: 88 }]);
  });
  it('05 cursed sword alone adds 50 G (165 G quote)', () => {
    expect(run(0, quote({ type: 'sword', cursed: true, material: 'steel', enchantment: 3 })))
      .toEqual([{ premium: 165 }]);
  });
  it('06 enchantment 5 adds 30 G (145 G sword quote)', () => {
    expect(run(0, quote({ type: 'sword', enchantment: 5 }))).toEqual([{ premium: 145 }]);
  });
  it('07 loyalty begins at exactly two years (95 G sword quote)', () => {
    expect(run(2, quote(item('sword')))).toEqual([{ premium: 95 }]);
  });
  it('08 subsequent quotes keep assessment and add follow-up discount (115, 100, 100 G)', () => {
    const sword = quote(item('sword'));
    expect(run(0, sword, sword, sword)).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
  });
  it('10 unknown quote item exits nonzero with stderr and no stdout results', () => {
    expectRejected(scenario(0, quote(item('broomstick'))));
  });
  it('11 regular steel sword damage of 500 G pays 400 G, leaving 1600 G', () => {
    expect(run(0, quote({ type: 'sword', material: 'steel', enchantment: 3 }), claim(0, damage('sword', 500)))[1])
      .toEqual(settlement(400, 1600));
  });
  it('12 separate sword and amulet damage entries pay 600 G after two deductibles', () => {
    expect(run(0, quote(item('sword'), item('amulet')), claim(0, damage('sword', 500), damage('amulet', 300)))[1])
      .toEqual(settlement(600, 2600));
  });
  it('13 enchantment 8 halves reimbursement even on dragon material (400 G payout)', () => {
    expect(run(0, quote({ type: 'sword', material: 'dragon', enchantment: 8 }), claim(0, damage('sword', 1000)))[1])
      .toEqual(settlement(400, 1600));
  });
  it('14 payout 350.5 G rounds down to 350 G', () => {
    expect(run(0, quote({ type: 'sword', enchantment: 8 }), claim(0, damage('sword', 901)))[1])
      .toEqual(settlement(350, 1650));
  });
  it('15 successive sword claims pay 1400 then 600 then zero G as cap runs out', () => {
    const loss = claim(0, damage('sword', 1500));
    const [, first, second, third] = run(0, quote(item('sword')), loss, loss, loss);
    expect([first, second, third]).toEqual([settlement(1400, 600), settlement(600, 0), settlement(0, 0)]);
  });
  it('16 two swords can both be damaged and have a combined 4000 G cap', () => {
    const loss = claim(0, damage('sword', 500), damage('sword', 500));
    const regular = item('sword');
    expect(run(0, quote(regular, regular), loss)[1]).toEqual(settlement(800, 3200));
    expect(run(0, quote({ ...regular, enchantment: 8 }, regular), loss)[1]).toEqual(settlement(550, 3450));
  });
  it('17 too many sword damages exits nonzero and rejects the whole claim', () => {
    expectRejected(scenario(0, quote(item('sword')), claim(0, damage('sword', 500), damage('sword', 500))));
  });
  it('18 negative damage exits nonzero with stderr', () => {
    expectRejected(scenario(0, quote(item('sword')), claim(0, damage('sword', -200))));
  });
  it('19 damage below the deductible pays zero and does not increase cap', () => {
    expect(run(0, quote(item('sword')), claim(0, damage('sword', 50)))[1]).toEqual(settlement(0, 2000));
    expect(run(0, quote(item('sword'), item('amulet')), claim(0, damage('sword', 50), damage('amulet', 300)))[1])
      .toEqual(settlement(200, 3000));
  });

  describe('validation', () => {
    it('09 premium 197.5 G rounds up to 198 G', () => {
      expect(run(0, quote(item('sword'), ...copies('rune', 2), item('moonstone')))).toEqual([{ premium: 198 }]);
    });
    it('20 two runes have 50 G base (60 G quote)', () => {
      expect(run(0, quote(...copies('rune', 2)))).toEqual([{ premium: 60 }]);
    });
    it('21 four runes have 100 G base (115 G quote)', () => {
      expect(run(0, quote(...copies('rune', 4)))).toEqual([{ premium: 115 }]);
    });
    it('22 seven runes have 175 G base (198 G quote)', () => {
      expect(run(0, quote(...copies('rune', 7)))).toEqual([{ premium: 198 }]);
    });
    it('23 three runes and three moonstones have 120 G base (137 G quote)', () => {
      expect(run(0, quote(...copies('rune', 3), ...copies('moonstone', 3)))).toEqual([{ premium: 137 }]);
    });
    it('24 curse is item-scoped: cursed sword and plain amulet cost 231 G', () => {
      expect(run(0, quote({ type: 'sword', cursed: true }, item('amulet')))).toEqual([{ premium: 231 }]);
    });
    it('25 enchantment is item-scoped and stacks with curse (261 G for sword and amulet)', () => {
      expect(run(0, quote({ type: 'sword', cursed: true, enchantment: 5 }, item('amulet')))).toEqual([{ premium: 261 }]);
    });
    it('26 enchantment 4 has no surcharge with or without a curse (115 and 165 G)', () => {
      const sword = { type: 'sword', enchantment: 4 };
      expect(run(0, quote(sword))).toEqual([{ premium: 115 }]);
      expect(run(0, quote({ ...sword, cursed: true }))).toEqual([{ premium: 165 }]);
    });
    it('27 loyalty does not apply after one year (115 G sword quote)', () => {
      expect(run(1, quote(item('sword')))).toEqual([{ premium: 115 }]);
    });
    it('28 long-standing second quote on a new cursed enchanted sword costs 160 G', () => {
      const sword = { type: 'sword', material: 'steel', cursed: true, enchantment: 7 };
      expect(run(3, quote(item('potion')), quote(sword))[1]).toEqual({ premium: 160 });
    });
    it('29 premium retains intermediate fractions through stacked discounts (24 G loyal rune follow-up)', () => {
      expect(run(2, quote(), quote(item('rune')))[1]).toEqual({ premium: 24 });
    });
    it('30 component damage pays normally: 200 G rune damage pays 100 G, leaving 400 G', () => {
      expect(run(0, quote(item('rune')), claim(0, damage('rune', 200)))[1]).toEqual(settlement(100, 400));
    });
    it('31 dragon enchantment 9 pays 400 G on 1000 G damage', () => {
      expect(run(0, quote({ type: 'sword', material: 'dragon', enchantment: 9 }), claim(0, damage('sword', 1000)))[1])
        .toEqual(settlement(400, 1600));
    });
    it('32 dragon enchantment 5 pays 700 G on 800 G damage', () => {
      expect(run(0, quote({ type: 'sword', material: 'dragon', enchantment: 5 }), claim(0, damage('sword', 800)))[1])
        .toEqual(settlement(700, 1300));
    });
    it('33 steel enchantment 9 pays 400 G on 1000 G damage', () => {
      expect(run(0, quote({ type: 'sword', material: 'steel', enchantment: 9 }), claim(0, damage('sword', 1000)))[1])
        .toEqual(settlement(400, 1600));
    });
    it('34 cursed sword cap stays 2000 G despite a 165 G quote', () => {
      expect(run(0, quote({ type: 'sword', cursed: true }), claim(0))).toEqual([{ premium: 165 }, settlement(0, 2000)]);
    });
    it('35 sword and rune block cap is 3500 G despite the block discount', () => {
      expect(run(0, quote(item('sword'), ...copies('rune', 3)), claim(0))).toEqual([{ premium: 181 }, settlement(0, 3500)]);
    });
    it('36 staff, potion and moonstone independently add 1600, 800 and 500 G to caps', () => {
      const claims = ['staff', 'potion', 'moonstone'].map(type => run(0, quote(item(type)), claim(0, damage(type, 200)))[1]);
      expect(claims).toEqual([settlement(100, 1500), settlement(100, 700), settlement(100, 400)]);
    });
    it('37 amulet damage on a sword policy exits nonzero with stderr', () => {
      expectRejected(scenario(0, quote(item('sword')), claim(0, damage('amulet', 300))));
    });
    it('38 unknown damage type exits nonzero with stderr', () => {
      expectRejected(scenario(0, quote(item('sword')), claim(0, damage('broomstick', 300))));
    });
    it('39 schema example yields 59 G premium, 100 G payout and 1100 G remaining', () => {
      const loss = { ...claim(0, damage('amulet', 200)), incident: { cause: 'fire', damages: [damage('amulet', 200)] } };
      const result = cli(scenario(5, quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }), loss));
      expect(result.status).toBe(0);
      expect(result.stderr).toBe('');
      expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, settlement(100, 1100)] });
    });
    it('40 a claim uses quote step index and does not consume any other policy cap', () => {
      expect(run(0,
        quote(item('sword')), claim(0, damage('sword', 1500)),
        quote(item('amulet')), claim(2, damage('amulet', 200)), claim(0, damage('sword', 300)),
      )).toEqual([{ premium: 115 }, settlement(1400, 600), { premium: 62 }, settlement(100, 1100), settlement(200, 400)]);
    });
    it('41 two fractional damage reimbursements are rounded only after summing (701 G)', () => {
      const sword = { type: 'sword', enchantment: 8 };
      expect(run(0, quote(sword, sword), claim(0, damage('sword', 901), damage('sword', 901)))[1])
        .toEqual(settlement(701, 3299));
    });
  });
});
