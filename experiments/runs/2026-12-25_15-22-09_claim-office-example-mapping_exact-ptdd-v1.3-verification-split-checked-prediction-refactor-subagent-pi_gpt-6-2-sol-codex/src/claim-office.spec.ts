import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runScenario } from './scenario.js';

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
const quote = (...items: Item[]) => ({ op: 'quote' as const, items });
const item = (type: string, attributes: Omit<Item, 'type'> = {}): Item => ({ type, ...attributes });

const damage = (itemType: string, amount: number) => ({ itemType, amount });
const claim = (policy: number, ...damages: ReturnType<typeof damage>[]) =>
  ({ op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages } });

function expectRejection(steps: object[]) {
  const output = spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps }), encoding: 'utf8',
  });
  expect(output.status).toBeGreaterThan(0);
  expect(output.stderr.trim()).not.toBe('');
  expect(output.stdout).toBe('');
}

function results(steps: Parameters<typeof runScenario>[0]['steps'], yearsWithMHPCO = 0) {
  const scenario = { customer: { yearsWithMHPCO }, steps };
  return runScenario(scenario).results;
}

describe('claim-office', () => {
  it('01 empty quote costs 5 G via the CLI', () => {
    const output = spawnSync('./claim-office', [], {
      input: JSON.stringify({ customer: { yearsWithMHPCO: 0 }, steps: [quote()] }),
      encoding: 'utf8',
    });
    expect(output.status, output.stderr).toBe(0);
    expect(JSON.parse(output.stdout).results).toEqual([{ premium: 5 }]);
  });
  it('02 price list: sword 115 G, amulet 71 G, staff 93 G, potion 49 G, components 33 G each with assessment and fee', () => {
    const types = ['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'];
    // Independent scenarios so each quote is the first contract.
    const premiums = types.map(type => {
      const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [quote(item(type))] };
      return runScenario(scenario).results[0].premium;
    });
    expect(premiums).toEqual([115, 71, 93, 49, 33, 33]);
  });
  it('03 unknown quote item exits nonzero with stderr and no stdout', () => {
    expectRejection([quote(item('broomstick'))]);
  });
  it('04 exactly three runes have 60 G base, 71 G total', () => {
    expect(results([quote(item('rune'), item('rune'), item('rune'))])).toEqual([{ premium: 71 }]);
  });
  it('05 cursed sword with enchantment 3 costs 165 G for a newcomer', () => {
    expect(results([quote(item('sword', { cursed: true, enchantment: 3 }))])).toEqual([{ premium: 165 }]);
  });
  it('06 enchantment 5 adds 30 G to a cursed sword for 195 G total', () => {
    expect(results([quote(item('sword', { cursed: true, enchantment: 5 }))])).toEqual([{ premium: 195 }]);
  });
  it('07 exactly two years earns loyalty: sword costs 95 G', () => {
    expect(results([quote(item('sword'))], 2)).toEqual([{ premium: 95 }]);
  });
  it('08 subsequent quotes cost 100 G for a sword, retaining first insurance', () => {
    const sword = quote(item('sword'));
    expect(results([sword, sword, sword])).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }]);
  });
  it('09 standard steel sword damage of 500 G pays 400 G and leaves 1600 G', () => {
    const sword = item('sword', { material: 'steel', enchantment: 3 });
    expect(results([quote(sword), claim(0, damage('sword', 500))])[1]).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('10 per-policy cap uses twice each catalogue insurance value', () => {
    const types = ['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'];
    const caps = types.map(type => results([quote(item(type)), claim(0)])[1].remainingCap);
    expect(caps).toEqual([2000, 1200, 1600, 800, 500, 500]);
  });
  it('11 enchantment 8 beats dragon material: 1000 G damage pays 400 G', () => {
    const sword = item('sword', { material: 'dragon', enchantment: 8 });
    expect(results([quote(sword), claim(0, damage('sword', 1000))])[1].payout).toBe(400);
  });
  it('12 one incident deducts 100 G separately for sword and amulet: pays 600 G, leaves 2600 G', () => {
    const steps = [quote(item('sword'), item('amulet')), claim(0, damage('sword', 500), damage('amulet', 300))];
    expect(results(steps)[1]).toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('14 excess damages of one type reject the whole claim with nonzero exit and stderr', () => {
    expectRejection([quote(item('sword')), claim(0, damage('sword', 500), damage('sword', 300))]);
  });
  it('15 negative damage rejects with nonzero exit and stderr', () => {
    expectRejection([quote(item('sword')), claim(0, damage('sword', -200))]);
  });
  it('16 damage below deductible pays zero', () => {
    expect(results([quote(item('sword')), claim(0, damage('sword', 50))])[1]).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('17 successive 1500 G damages pay 1400 G then 600 G and exhaust cap', () => {
    const incident = claim(0, damage('sword', 1500));
    expect(results([quote(item('sword')), incident, incident]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it('18 fractional payout of 350.5 G rounds to 350 G', () => {
    const sword = item('sword', { enchantment: 8 });
    expect(results([quote(sword), claim(0, damage('sword', 901))])[1]).toEqual({ payout: 350, remainingCap: 1650 });
  });

  describe('validation', () => {
    it('13 two swords contribute 4000 G cap and each damage gets its own deductible', () => {
      const sword = item('sword');
      const steps = [quote(sword, sword), claim(0, damage('sword', 500), damage('sword', 300))];
      expect(results(steps)[1]).toEqual({ payout: 600, remainingCap: 3400 });
    });
    it('19 two runes cost 50 G base, 60 G total', () => {
      expect(results([quote(item('rune'), item('rune'))])).toEqual([{ premium: 60 }]);
    });
    it('20 four runes cost 100 G base, 115 G total', () => {
      expect(results([quote(...Array<Item>(4).fill(item('rune')))])).toEqual([{ premium: 115 }]);
    });
    it('21 seven runes cost 175 G base, 198 G total rounded up', () => {
      expect(results([quote(...Array<Item>(7).fill(item('rune')))])).toEqual([{ premium: 198 }]);
    });
    it('22 two runes and a moonstone cost 75 G base, 88 G total', () => {
      expect(results([quote(item('rune'), item('rune'), item('moonstone'))])).toEqual([{ premium: 88 }]);
    });
    it('23 three runes and three moonstones form separate blocks: 120 G base, 137 G total', () => {
      const runes = Array<Item>(3).fill(item('rune'));
      const moonstones = Array<Item>(3).fill(item('moonstone'));
      expect(results([quote(...runes, ...moonstones)])).toEqual([{ premium: 137 }]);
    });
    it('24 curse on sword does not affect plain amulet: 210 G before assessment and fee, 231 G total', () => {
      expect(results([quote(item('sword', { cursed: true }), item('amulet'))])).toEqual([{ premium: 231 }]);
    });
    it('25 enchantment 4 has no surcharge with or without a curse: 115 G and 165 G', () => {
      expect(results([quote(item('sword', { enchantment: 4 }))])).toEqual([{ premium: 115 }]);
      expect(results([quote(item('sword', { enchantment: 4, cursed: true }))])).toEqual([{ premium: 165 }]);
    });
    it('26 enchantment surcharge affects only the enchanted sword: 211 G total with a plain amulet', () => {
      expect(results([quote(item('sword', { enchantment: 5 }), item('amulet'))])).toEqual([{ premium: 211 }]);
    });
    it('27 long-standing customer second contract with cursed level 7 sword costs 160 G', () => {
      const sword = item('sword', { material: 'steel', cursed: true, enchantment: 7 });
      expect(results([quote(item('amulet')), quote(sword)], 3)[1].premium).toBe(160);
    });
    it('28 dragon sword at level 9 pays 400 G from 1000 G damage', () => {
      const sword = item('sword', { material: 'dragon', enchantment: 9 });
      expect(results([quote(sword), claim(0, damage('sword', 1000))])[1].payout).toBe(400);
    });
    it('29 dragon sword at level 5 pays 700 G from 800 G damage', () => {
      const sword = item('sword', { material: 'dragon', enchantment: 5 });
      expect(results([quote(sword), claim(0, damage('sword', 800))])[1].payout).toBe(700);
    });
    it('30 steel sword at level 9 pays 400 G from 1000 G damage', () => {
      const sword = item('sword', { material: 'steel', enchantment: 9 });
      expect(results([quote(sword), claim(0, damage('sword', 1000))])[1].payout).toBe(400);
    });
    it('31 rune damage of 200 G pays 100 G and leaves 400 G', () => {
      expect(results([quote(item('rune')), claim(0, damage('rune', 200))])[1]).toEqual({ payout: 100, remainingCap: 400 });
    });
    it('32 cursed sword retains 2000 G cap despite 165 G premium', () => {
      expect(results([quote(item('sword', { cursed: true })), claim(0)])).toEqual([
        { premium: 165 }, { payout: 0, remainingCap: 2000 },
      ]);
    });
    it('33 sword and rune block retain 3500 G cap despite the block discount', () => {
      const rune = item('rune');
      expect(results([quote(item('sword'), rune, rune, rune), claim(0)])).toEqual([
        { premium: 181 }, { payout: 0, remainingCap: 3500 },
      ]);
    });
    it('34 uninsured known and unknown damage types exit nonzero with stderr', () => {
      const policy = quote(item('sword'));
      expectRejection([policy, claim(0, damage('amulet', 200))]);
      expectRejection([policy, claim(0, damage('broomstick', 200))]);
    });
    it('35 schema scenario costs 59 G and pays 100 G, leaving 1100 G', () => {
      const output = spawnSync('./claim-office', [], {
        input: JSON.stringify({
          customer: { yearsWithMHPCO: 5 },
          steps: [quote(item('amulet', { material: 'silver', enchantment: 2, cursed: false })), {
            op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage('amulet', 200)] },
          }],
        }),
        encoding: 'utf8',
      });
      expect(output.status, output.stderr).toBe(0);
      expect(JSON.parse(output.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
    });
    it('36 follow-up and loyalty use policy base, excluding item surcharges', () => {
      const mixed = quote(item('sword', { cursed: true }), item('amulet'));
      expect(results([quote(item('staff')), mixed], 2)[1].premium).toBe(175);
    });
    it('37 final payout rounds only after summing fractional damages', () => {
      const sword = item('sword', { enchantment: 8 });
      const steps = [quote(sword, sword), claim(0, damage('sword', 901), damage('sword', 901))];
      expect(results(steps)[1]).toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('38 claim uses the quote step index and keeps each policy cap separate', () => {
      const steps = [
        quote(item('sword')), claim(0, damage('sword', 1500)),
        quote(item('amulet')), claim(2, damage('amulet', 200)),
        claim(0, damage('sword', 1500)),
      ];
      expect(results(steps)).toEqual([
        { premium: 115 }, { payout: 1400, remainingCap: 600 },
        { premium: 62 }, { payout: 100, remainingCap: 1100 },
        { payout: 600, remainingCap: 0 },
      ]);
    });
  });
});
