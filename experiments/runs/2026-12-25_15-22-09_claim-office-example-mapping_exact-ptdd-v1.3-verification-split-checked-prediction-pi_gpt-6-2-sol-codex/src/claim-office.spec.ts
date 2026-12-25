import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runScenario, type Scenario } from './scenario.js';

function runCli(steps: object[], yearsWithMHPCO = 0) {
  const input = JSON.stringify({ customer: { yearsWithMHPCO }, steps });
  return spawnSync('./claim-office', { input, encoding: 'utf8' });
}

function run(steps: Scenario['steps'], yearsWithMHPCO = 0) {
  return runScenario({ customer: { yearsWithMHPCO }, steps });
}

function quote(type: string) {
  return { op: 'quote' as const, items: [{ type }] };
}

function claim(policy: number, ...damages: { itemType: string; amount: number }[]) {
  return { op: 'claim' as const, policy, incident: { cause: 'fire', damages } };
}

function damage(itemType: string, amount: number) {
  return { itemType, amount };
}

describe('claim-office', () => {
  it('01 empty quote costs 5 G', () => {
    const result = runCli([{ op: 'quote', items: [] }]);
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 5 }] });
  });
  it('02 first plain sword costs 115 G', () => {
    expect(run([quote('sword')])).toEqual([{ premium: 115 }]);
  });
  it('03 first plain amulet costs 71 G', () => {
    expect(run([quote('amulet')])).toEqual([{ premium: 71 }]);
  });
  it('04 first plain staff costs 93 G', () => {
    expect(run([quote('staff')])).toEqual([{ premium: 93 }]);
  });
  it('05 first plain potion costs 49 G', () => {
    expect(run([quote('potion')])).toEqual([{ premium: 49 }]);
  });
  it('06 two runes have 50 G base and cost 60 G', () => {
    expect(run([{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }] }])).toEqual([{ premium: 60 }]);
  });
  it('07 one moonstone has 25 G base and costs 33 G rounded up', () => {
    expect(run([quote('moonstone')])).toEqual([{ premium: 33 }]);
  });
  it('08 exactly three runes have 60 G base and cost 71 G', () => {
    expect(run([{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }])).toEqual([{ premium: 71 }]);
  });
  it('09 newcomer cursed sword costs 165 G', () => {
    expect(run([{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }] }])).toEqual([{ premium: 165 }]);
  });
  it('10 enchantment 5 sword costs 145 G', () => {
    expect(run([{ op: 'quote', items: [{ type: 'sword', enchantment: 5 }] }])).toEqual([{ premium: 145 }]);
  });
  it('11 exactly two years earns loyalty: sword costs 95 G', () => {
    expect(run([quote('sword')], 2)).toEqual([{ premium: 95 }]);
  });
  it('12 second and later sword quotes cost 100 G each', () => {
    expect(run([quote('sword'), quote('sword'), quote('sword')])).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
  });
  it('13 unknown quoted type exits nonzero with stderr and no stdout', () => {
    const result = runCli([quote('broomstick')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('14 standard steel sword damage of 500 G pays 400 G, leaving 1600 G', () => {
    const sword = { type: 'sword', material: 'steel', enchantment: 3 };
    expect(run([{ op: 'quote', items: [sword] }, claim(0, damage('sword', 500))])[1])
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('15 damage below the deductible pays 0 G, leaving 2000 G', () => {
    expect(run([quote('sword'), claim(0, damage('sword', 50))])[1])
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('16 two 1500 G sword claims pay 1400 G and 600 G, leaving 600 G and 0 G', () => {
    const incident = claim(0, damage('sword', 1500));
    expect(run([quote('sword'), incident, incident]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 },
    ]);
  });
  it('18 amulet cap is 1200 G', () => {
    expect(run([quote('amulet'), claim(0)])[1]).toEqual({ payout: 0, remainingCap: 1200 });
  });
  it('19 staff cap is 1600 G', () => {
    expect(run([quote('staff'), claim(0)])[1]).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it('20 potion cap is 800 G', () => {
    expect(run([quote('potion'), claim(0)])[1]).toEqual({ payout: 0, remainingCap: 800 });
  });
  it('21 rune damage of 200 G pays 100 G, leaving 400 G', () => {
    expect(run([quote('rune'), claim(0, damage('rune', 200))])[1]).toEqual({ payout: 100, remainingCap: 400 });
  });
  it('22 moonstone cap is 500 G', () => {
    expect(run([quote('moonstone'), claim(0)])[1]).toEqual({ payout: 0, remainingCap: 500 });
  });
  it('23 dragon sword at enchantment 8 pays 400 G on 1000 G damage', () => {
    const items = [{ type: 'sword', material: 'dragon', enchantment: 8 }];
    expect(run([{ op: 'quote', items }, claim(0, damage('sword', 1000))])[1])
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('24 fractional claim of 350.5 G pays 350 G', () => {
    const items = [{ type: 'sword', enchantment: 8 }];
    expect(run([{ op: 'quote', items }, claim(0, damage('sword', 901))])[1])
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('25 two swords have cap 4000 G and each damage gets a deductible', () => {
    const items = [{ type: 'sword' }, { type: 'sword', enchantment: 8 }];
    const incident = claim(0, damage('sword', 500), damage('sword', 1000));
    expect(run([{ op: 'quote', items }, incident])[1]).toEqual({ payout: 800, remainingCap: 3200 });
  });
  it('27 negative damage exits nonzero with stderr', () => {
    const result = runCli([quote('sword'), claim(0, damage('sword', -200))]);
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
  });

  describe('validation', () => {
    it('26 excess sword damage entries reject the whole claim with nonzero status', () => {
      const result = runCli([quote('sword'), claim(0, damage('sword', 400), damage('sword', 400))]);
      expect(result.status).not.toBe(0);
      expect(result.stdout).toBe('');
    });
    it('17 cursed sword cap stays 2000 G even at premium 165 G', () => {
      const items = [{ type: 'sword', cursed: true }];
      expect(run([{ op: 'quote', items }, claim(0)])).toEqual([
        { premium: 165 }, { payout: 0, remainingCap: 2000 },
      ]);
    });
    it('28 four runes have 100 G base and cost 115 G', () => {
      const items = Array.from({ length: 4 }, () => ({ type: 'rune' }));
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 115 }]);
    });
    it('29 seven runes have 175 G base and cost 198 G, up from 197.5 G', () => {
      const items = Array.from({ length: 7 }, () => ({ type: 'rune' }));
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 198 }]);
    });
    it('30 two runes and a moonstone have 75 G base and cost 88 G', () => {
      const items = ['rune', 'rune', 'moonstone'].map(type => ({ type }));
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 88 }]);
    });
    it('31 three runes and three moonstones have 120 G base and cost 137 G', () => {
      const types = ['rune', 'moonstone', 'rune', 'moonstone', 'rune', 'moonstone'];
      expect(run([{ op: 'quote', items: types.map(type => ({ type })) }])).toEqual([{ premium: 137 }]);
    });
    it('32 cursed sword and plain amulet have 210 G adjusted base and cost 231 G', () => {
      const items = [{ type: 'sword', cursed: true }, { type: 'amulet' }];
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 231 }]);
    });
    it('33 cursed sword at enchantment 5 costs 195 G', () => {
      const items = [{ type: 'sword', cursed: true, enchantment: 5 }];
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 195 }]);
    });
    it('34 cursed sword at enchantment 4 costs 165 G', () => {
      const items = [{ type: 'sword', cursed: true, enchantment: 4 }];
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 165 }]);
    });
    it('35 customer of one year gets no loyalty: sword costs 115 G', () => {
      expect(run([quote('sword')], 1)).toEqual([{ premium: 115 }]);
    });
    it('36 loyal customer’s second quote for a new cursed enchanted sword costs 160 G', () => {
      const items = [{ type: 'sword', material: 'steel', cursed: true, enchantment: 7 }];
      expect(run([quote('potion'), { op: 'quote', items }], 3)[1]).toEqual({ premium: 160 });
    });
    it('37 sword and amulet damage in one incident pays 600 G, leaving 2600 G', () => {
      const items = [{ type: 'sword' }, { type: 'amulet' }];
      const report = claim(0, damage('sword', 500), damage('amulet', 300));
      report.incident.cause = 'dragon attack';
      expect(run([{ op: 'quote', items }, report])[1]).toEqual({ payout: 600, remainingCap: 2600 });
    });
    it('38 dragon sword at enchantment 9 pays 400 G on 1000 G damage', () => {
      const items = [{ type: 'sword', material: 'dragon', enchantment: 9 }];
      expect(run([{ op: 'quote', items }, claim(0, damage('sword', 1000))])[1])
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('39 dragon sword at enchantment 5 pays 700 G on 800 G damage', () => {
      const items = [{ type: 'sword', material: 'dragon', enchantment: 5 }];
      expect(run([{ op: 'quote', items }, claim(0, damage('sword', 800))])[1])
        .toEqual({ payout: 700, remainingCap: 1300 });
    });
    it('40 steel sword at enchantment 9 pays 400 G on 1000 G damage', () => {
      const items = [{ type: 'sword', material: 'steel', enchantment: 9 }];
      expect(run([{ op: 'quote', items }, claim(0, damage('sword', 1000))])[1])
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('41 sword and a block of three runes have cap 3500 G', () => {
      const items = ['sword', 'rune', 'rune', 'rune'].map(type => ({ type }));
      expect(run([{ op: 'quote', items }, claim(0)])[1]).toEqual({ payout: 0, remainingCap: 3500 });
    });
    it('42 uninsured amulet damage exits nonzero with stderr', () => {
      const result = runCli([quote('sword'), claim(0, damage('amulet', 500))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr.trim()).not.toBe('');
    });
    it('43 unknown damage type exits nonzero with stderr', () => {
      const result = runCli([quote('sword'), claim(0, damage('broomstick', 500))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr.trim()).not.toBe('');
    });
    it('44 policy references use step indexes and balances are independent', () => {
      expect(run([
        quote('sword'), claim(0, damage('sword', 500)),
        quote('amulet'), claim(2, damage('amulet', 200)), claim(0, damage('sword', 200)),
      ])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 },
        { premium: 62 }, { payout: 100, remainingCap: 1100 }, { payout: 100, remainingCap: 1500 },
      ]);
    });
    it('45 schema example costs 59 G and pays 100 G, leaving 1100 G', () => {
      const items = [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }];
      const result = runCli([{ op: 'quote', items }, claim(0, damage('amulet', 200))], 5);
      expect(result.status, result.stderr).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      });
    });
    it('46 fractional reimbursements are summed before rounding: 701 G', () => {
      const items = Array.from({ length: 2 }, () => ({ type: 'sword', enchantment: 8 }));
      const report = claim(0, damage('sword', 901), damage('sword', 901));
      expect(run([{ op: 'quote', items }, report])[1]).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('47 two plain moonstones cost 60 G after final-only rounding', () => {
      const items = [{ type: 'moonstone' }, { type: 'moonstone' }];
      expect(run([{ op: 'quote', items }])).toEqual([{ premium: 60 }]);
    });
  });
});
