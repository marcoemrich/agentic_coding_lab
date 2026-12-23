import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { basePremium, runScenario, type Item, type Scenario } from './claim-office.js';

const quote = (...items: Item[]) => ({ op: 'quote' as const, items });
const scenario = (steps: Scenario['steps'], yearsWithMHPCO = 0) =>
  runScenario({ customer: { yearsWithMHPCO }, steps }).results;

const damage = (itemType: string, amount: number) => ({ itemType, amount });
const claim = (policy: number, ...damages: ReturnType<typeof damage>[]) => ({
  op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages },
});

const invoke = (steps: Scenario['steps'], yearsWithMHPCO = 0) => spawnSync('./claim-office', [], {
  input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
  encoding: 'utf8',
});

describe('MHPCO claim office', () => {
  it('01 empty quote costs only 5 G', () => {
    expect(scenario([quote()])).toEqual([{ premium: 5 }]);
  });
  it('02 catalogue base premiums are sword 100, amulet 60, staff 80, potion 40, rune 25, moonstone 25 G', () => {
    expect(['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'].map(basePremium))
      .toEqual([100, 60, 80, 40, 25, 25]);
  });
  it('03 first insurance adds 10 G on a 100 G sword, for 115 G', () => {
    expect(scenario([quote({ type: 'sword' })])).toEqual([{ premium: 115 }]);
  });
  it('04 exactly three runes have a 60 G base, for 71 G', () => {
    const rune = { type: 'rune' };
    expect(scenario([quote(rune, rune, rune)])).toEqual([{ premium: 71 }]);
  });
  it('05 cursed sword with plain amulet adds 50 G only, for 231 G', () => {
    expect(scenario([quote({ type: 'sword', cursed: true }, { type: 'amulet' })])).toEqual([{ premium: 231 }]);
  });
  it('06 enchantment 5 adds 30 G only on the affected sword, for 211 G with a plain amulet', () => {
    expect(scenario([quote({ type: 'sword', enchantment: 5 }, { type: 'amulet' })])).toEqual([{ premium: 211 }]);
  });
  it('07 exactly two years earns 20% off the policy base, for 199 G on a cursed sword and plain amulet', () => {
    expect(scenario([quote({ type: 'sword', cursed: true }, { type: 'amulet' })], 2)).toEqual([{ premium: 199 }]);
  });
  it('08 each quote after the first takes 15% off base and still adds first insurance, yielding 115, 100, 100 G', () => {
    const swordQuote = quote({ type: 'sword' });
    expect(scenario([swordQuote, swordQuote, swordQuote])).toEqual([115, 100, 100].map(premium => ({ premium })));
  });
  it('09 premium 197.5 G rounds up to 198 G', () => {
    expect(scenario([quote({ type: 'rune' }, { type: 'sword', cursed: true, enchantment: 5 })], 2))
      .toEqual([{ premium: 198 }]);
  });
  it('10 unknown quote item is rejected, represented in the scenario core by an exception', () => {
    expect(() => scenario([quote({ type: 'broomstick' })])).toThrow();
  });
  it('11 steel sword enchantment 3, 500 G damage pays 400 G and leaves 1600 G', () => {
    const sword = { type: 'sword', material: 'steel', enchantment: 3 };
    expect(scenario([quote(sword), claim(0, damage('sword', 500))])[1])
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('12 policy catalogue insurance values are sword 1000, amulet 600, staff 800, potion 400, rune 250, moonstone 250 G, doubled for caps', () => {
    const types = ['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone'];
    const claims = types.map(type => scenario([quote({ type }), claim(0, damage(type, 100))])[1]);
    expect(claims).toEqual([2000, 1200, 1600, 800, 500, 500].map(remainingCap => ({ payout: 0, remainingCap })));
  });
  it('13 dragon sword enchantment 8, 1000 G damage pays 400 G', () => {
    const sword = { type: 'sword', material: 'dragon', enchantment: 8 };
    expect(scenario([quote(sword), claim(0, damage('sword', 1000))])[1])
      .toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('14 sword and amulet damage 500 and 300 G pays 600 G and leaves 2600 G', () => {
    expect(scenario([quote({ type: 'sword' }, { type: 'amulet' }), claim(0, damage('sword', 500), damage('amulet', 300))])[1])
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('15 damage below the deductible pays zero and leaves the cap intact', () => {
    expect(scenario([quote({ type: 'sword' }), claim(0, damage('sword', 50))])[1])
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('16 excess damages of one type reject the whole claim, represented in the core by an exception', () => {
    expect(() => scenario([quote({ type: 'sword' }), claim(0, damage('sword', 500), damage('sword', 300))])).toThrow();
  });
  it('17 negative 200 G damage rejects the claim, represented in the core by an exception', () => {
    expect(() => scenario([quote({ type: 'sword' }), claim(0, damage('sword', -200))])).toThrow();
  });
  it('18 final 350.5 G payout rounds down to 350 G', () => {
    expect(scenario([quote({ type: 'sword', enchantment: 8 }), claim(0, damage('sword', 901))])[1])
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('19 successive 1500 G damages pay 1400 then 600 G, leaving 600 then zero', () => {
    const incident = claim(0, damage('sword', 1500));
    expect(scenario([quote({ type: 'sword' }), incident, incident]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it('20 executable reads stdin and returns the schema example as premium 59 G, payout 100 G, remaining cap 1100 G', () => {
    const result = invoke([
      quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
      { ...claim(0, damage('amulet', 200)), incident: { cause: 'fire', damages: [damage('amulet', 200)] } },
    ], 5);
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });

  describe('validation', () => {
    it('21 executable rejects a broomstick quote with nonzero status, stderr and no stdout results', () => {
      const result = invoke([quote({ type: 'broomstick' })]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr).toMatch(/broomstick/i);
      expect(result.stdout).toBe('');
    });
    it('22 two runes have base 50 G, total 60 G', () => {
      expect(scenario([quote({ type: 'rune' }, { type: 'rune' })])).toEqual([{ premium: 60 }]);
    });
    it('23 four runes have base 100 G, total 115 G', () => {
      const runes = Array.from({ length: 4 }, () => ({ type: 'rune' }));
      expect(scenario([quote(...runes)])).toEqual([{ premium: 115 }]);
    });
    it('24 seven runes have base 175 G, total 198 G', () => {
      const runes = Array.from({ length: 7 }, () => ({ type: 'rune' }));
      expect(scenario([quote(...runes)])).toEqual([{ premium: 198 }]);
    });
    it('25 two runes and a moonstone have base 75 G, total 88 G', () => {
      const rune = { type: 'rune' };
      expect(scenario([quote(rune, rune, { type: 'moonstone' })])).toEqual([{ premium: 88 }]);
    });
    it('26 three runes and three moonstones have base 120 G, total 137 G', () => {
      const rune = { type: 'rune' }, moonstone = { type: 'moonstone' };
      expect(scenario([quote(rune, rune, rune, moonstone, moonstone, moonstone)])).toEqual([{ premium: 137 }]);
    });
    it('27 enchantment 4 has no surcharge, plain or cursed: 115 or 165 G', () => {
      const sword = { type: 'sword', enchantment: 4 };
      expect([sword, { ...sword, cursed: true }].map(item => scenario([quote(item)])[0]))
        .toEqual([{ premium: 115 }, { premium: 165 }]);
    });
    it('28 cursed enchantment 5 sword has both surcharges, total 195 G', () => {
      expect(scenario([quote({ type: 'sword', cursed: true, enchantment: 5 })])).toEqual([{ premium: 195 }]);
    });
    it('29 newcomer cursed sword integration yields 165 G', () => {
      const sword = { type: 'sword', material: 'steel', enchantment: 3, cursed: true };
      expect(scenario([quote(sword)], 0)).toEqual([{ premium: 165 }]);
    });
    it('30 loyal second contract on a new cursed enchantment 7 sword costs 160 G', () => {
      const sword = { type: 'sword', material: 'steel', enchantment: 7, cursed: true };
      expect(scenario([quote({ type: 'amulet' }), quote(sword)], 3)[1]).toEqual({ premium: 160 });
    });
    it('31 rune damaged for 200 G pays 100 G leaving 400 G', () => {
      expect(scenario([quote({ type: 'rune' }), claim(0, damage('rune', 200))])[1])
        .toEqual({ payout: 100, remainingCap: 400 });
    });
    it('32 dragon sword enchantment 9 pays 400 G on 1000 G damage', () => {
      const sword = { type: 'sword', material: 'dragon', enchantment: 9 };
      expect(scenario([quote(sword), claim(0, damage('sword', 1000))])[1])
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('33 dragon sword enchantment 5 pays 700 G on 800 G damage', () => {
      const sword = { type: 'sword', material: 'dragon', enchantment: 5 };
      expect(scenario([quote(sword), claim(0, damage('sword', 800))])[1])
        .toEqual({ payout: 700, remainingCap: 1300 });
    });
    it('34 steel sword enchantment 9 pays 400 G on 1000 G damage', () => {
      const sword = { type: 'sword', material: 'steel', enchantment: 9 };
      expect(scenario([quote(sword), claim(0, damage('sword', 1000))])[1])
        .toEqual({ payout: 400, remainingCap: 1600 });
    });
    it('35 two swords are insured for 2000 G with a 4000 G cap and separate deductibles, paying 600 G on 500 and 300 G', () => {
      const sword = { type: 'sword' };
      expect(scenario([quote(sword, sword), claim(0, damage('sword', 500), damage('sword', 300))])[1])
        .toEqual({ payout: 600, remainingCap: 3400 });
    });
    it('36 cursed sword at 165 G still has cap 2000 G', () => {
      expect(scenario([quote({ type: 'sword', cursed: true }), claim(0, damage('sword', 100))]))
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }]);
    });
    it('37 sword and discounted block insure for 1750 G, cap 3500 G', () => {
      const rune = { type: 'rune' };
      expect(scenario([quote({ type: 'sword' }, rune, rune, rune), claim(0, damage('sword', 100))]))
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }]);
    });
    it('38 two half-G payout fractions combine before rounding: 701 G', () => {
      const sword = { type: 'sword', enchantment: 8 };
      expect(scenario([quote(sword, sword), claim(0, damage('sword', 901), damage('sword', 901))])[1])
        .toEqual({ payout: 701, remainingCap: 3299 });
    });
    it('39 one rune and one moonstone with loyalty combine before rounding, for 50 G', () => {
      expect(scenario([quote({ type: 'rune' }, { type: 'moonstone' })], 2)).toEqual([{ premium: 50 }]);
    });
    it('40 a claim uses a later quote step index and never consumes another policy cap', () => {
      const swordDamage = claim(0, damage('sword', 500));
      expect(scenario([
        quote({ type: 'sword' }), swordDamage, quote({ type: 'amulet' }),
        claim(2, damage('amulet', 200)), swordDamage,
      ])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 400, remainingCap: 1200 },
      ]);
    });
    it('41 executable rejects excess sword damage with nonzero status and no partial results', () => {
      const result = invoke([quote({ type: 'sword' }), claim(0, damage('sword', 500), damage('sword', 300))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stdout).toBe('');
    });
    it('42 executable rejects damage to a known but uninsured amulet with nonzero status and stderr', () => {
      const result = invoke([quote({ type: 'sword' }), claim(0, damage('amulet', 200))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr).toMatch(/amulet/i);
    });
    it('43 executable rejects damage to an unknown item with nonzero status and stderr', () => {
      const result = invoke([quote({ type: 'sword' }), claim(0, damage('broomstick', 200))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr).toMatch(/broomstick/i);
    });
    it('44 executable rejects negative damage with nonzero status and stderr', () => {
      const result = invoke([quote({ type: 'sword' }), claim(0, damage('sword', -200))]);
      expect(result.status).toBeGreaterThan(0);
      expect(result.stderr).toMatch(/negative.*-200/i);
    });
    it('45 no steps produces an empty results array', () => {
      expect(scenario([])).toEqual([]);
    });
    it('46 empty policy has zero cap', () => {
      expect(scenario([quote(), claim(0)])).toEqual([{ premium: 5 }, { payout: 0, remainingCap: 0 }]);
    });
  });
});
