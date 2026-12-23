import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

import { runScenario, type Claim, type Item, type Quote, type Scenario } from './claim-office.js';

const quote = (...items: Item[]): Quote => ({ op: 'quote', items });
const claim = (policy: number, ...damages: Claim['incident']['damages']): Claim =>
  ({ op: 'claim', policy, incident: { cause: 'fire', damages } });
const scenario = (steps: Scenario['steps'], yearsWithMHPCO = 0): Scenario => ({ customer: { yearsWithMHPCO }, steps });

function runCli(scenario: unknown) {
  return spawnSync('./claim-office', { input: JSON.stringify(scenario), encoding: 'utf8' });
}

describe('MHPCO claim office', () => {
  it('01 empty quote over the CLI costs 5 G and returns the results envelope', () => {
    const output = runCli({ customer: { yearsWithMHPCO: 0 }, steps: [{ op: 'quote', items: [] }] });
    expect(output.status).toBe(0);
    expect(JSON.parse(output.stdout)).toEqual({ results: [{ premium: 5 }] });
  });
  it('02 plain sword costs 115 G including first assessment', () => {
    expect(runScenario(scenario([quote({ type: 'sword' })], 0)).results).toEqual([{ premium: 115 }]);
  });
  it('03 plain amulet costs 71 G', () => {
    expect(runScenario(scenario([quote({ type: 'amulet' })], 0)).results).toEqual([{ premium: 71 }]);
  });
  it('04 plain staff costs 93 G', () => {
    expect(runScenario(scenario([quote({ type: 'staff' })], 0)).results).toEqual([{ premium: 93 }]);
  });
  it('05 plain potion costs 49 G', () => {
    expect(runScenario(scenario([quote({ type: 'potion' })], 0)).results).toEqual([{ premium: 49 }]);
  });
  it('06 two runes cost 60 G from a 50 G base', () => {
    expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' })], 0)).results).toEqual([{ premium: 60 }]);
  });
  it('07 moonstone costs 33 G from a 25 G base, rounded up from 32.5', () => {
    expect(runScenario(scenario([quote({ type: 'moonstone' })], 0)).results).toEqual([{ premium: 33 }]);
  });
  it('08 exactly three runes cost 71 G from a 60 G block', () => {
    expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' }, { type: 'rune' })], 0)).results).toEqual([{ premium: 71 }]);
  });
  it('09 newcomer with cursed sword pays 165 G', () => {
    expect(runScenario(scenario([quote({ type: 'sword', cursed: true, material: 'steel', enchantment: 3 })], 0)).results).toEqual([{ premium: 165 }]);
  });
  it('10 enchantment 5 adds 30 G to a cursed sword for a premium of 195 G', () => {
    expect(runScenario(scenario([quote({ type: 'sword', cursed: true, enchantment: 5 })], 0)).results).toEqual([{ premium: 195 }]);
  });
  it('11 exactly two years earns loyalty and a sword costs 95 G', () => {
    expect(runScenario(scenario([quote({ type: 'sword' })], 2)).results).toEqual([{ premium: 95 }]);
  });
  it('12 a third quote gets the same follow-up discount as the second, retaining assessment: 115, 100, 100 G', () => {
    const sword = quote({ type: 'sword' });
    expect(runScenario(scenario([sword, sword, sword])).results).toEqual([
      { premium: 115 }, { premium: 100 }, { premium: 100 },
    ]);
  });
  it('13 rejects broomstick quote with nonzero CLI exit, stderr and no stdout results', () => {
    const output = runCli(scenario([quote({ type: 'broomstick' })]));
    expect(output.status).not.toBe(0);
    expect(output.stderr.trim()).not.toBe('');
    expect(output.stdout).toBe('');
  });
  it('14 normal steel sword at enchantment 3, damage 500 G, pays 400 G with 1600 G remaining', () => {
    const policy = quote({ type: 'sword', material: 'steel', enchantment: 3 });
    expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 500 })])).results.at(-1)).toEqual({
      payout: 400, remainingCap: 1600,
    });
  });
  it('15 damage below the deductible pays 0 G and leaves 2000 G remaining', () => {
    const policy = quote({ type: 'sword' });
    expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 50 })])).results.at(-1)).toEqual({
      payout: 0, remainingCap: 2000,
    });
  });
  it('16 two damaged items take two deductibles, paying 600 G with 2600 G remaining', () => {
    const policy = quote({ type: 'sword' }, { type: 'amulet' });
    expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 })])).results.at(-1)).toEqual({
      payout: 600, remainingCap: 2600,
    });
  });
  it('17 dragon sword at enchantment 8 pays half before deductible: 400 G with 1600 G remaining', () => {
    const policy = quote({ type: 'sword', material: 'dragon', enchantment: 8 });
    expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 1000 })])).results.at(-1)).toEqual({
      payout: 400, remainingCap: 1600,
    });
  });
  it('18 fractional damage payouts are summed before rounding: 350 G remaining payout balance 3650 G', () => {
    const policy = quote({ type: 'sword', enchantment: 8 }, { type: 'sword', enchantment: 8 });
    expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 551 }, { itemType: 'sword', amount: 549 })])).results.at(-1)).toEqual({
      payout: 350, remainingCap: 3650,
    });
  });
  it('19 successive claims for 1500 G pay 1400 G then 600 G and exhaust the cap', () => {
    const loss = claim(0, { itemType: 'sword', amount: 1500 });
    expect(runScenario(scenario([quote({ type: 'sword' }), loss, loss])).results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ]);
  });
  it('20 rejects a claim on an uninsured amulet with nonzero CLI exit, stderr and no stdout results', () => {
    const output = runCli(scenario([quote({ type: 'sword' }), claim(0, { itemType: 'amulet', amount: 300 })]));
    expect(output.status).not.toBe(0);
    expect(output.stderr.trim()).not.toBe('');
    expect(output.stdout).toBe('');
  });
  it('21 rejects two sword damage entries on a one-sword policy with nonzero CLI exit, stderr and no stdout results', () => {
    const output = runCli(scenario([quote({ type: 'sword' }), claim(0, { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 })]));
    expect(output.status).not.toBe(0);
    expect(output.stderr.trim()).not.toBe('');
    expect(output.stdout).toBe('');
  });
  it('22 rejects damage of -200 G with nonzero CLI exit, stderr and no stdout results', () => {
    const output = runCli(scenario([quote({ type: 'sword' }), claim(0, { itemType: 'sword', amount: -200 })]));
    expect(output.status).not.toBe(0);
    expect(output.stderr.trim()).not.toBe('');
    expect(output.stdout).toBe('');
  });
  it('23 rejects reference to a non-quote step as an invalid CLI scenario: nonzero exit and stderr', () => {
    const output = runCli(scenario([quote({ type: 'sword' }), claim(0, { itemType: 'sword', amount: 500 }), claim(1)]));
    expect(output.status).not.toBe(0);
    expect(output.stderr.trim()).not.toBe('');
    expect(output.stdout).toBe('');
  });

  describe('validation', () => {
    it('24 four runes cost 115 G from a 100 G base without a block', () => {
      expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' })], 0)).results).toEqual([{ premium: 115 }]);
    });
    it('25 seven runes cost 198 G from 197.5 G without a block', () => {
      expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' })], 0)).results).toEqual([{ premium: 198 }]);
    });
    it('26 two runes plus a moonstone cost 88 G from a 75 G base without a block', () => {
      expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' })], 0)).results).toEqual([{ premium: 88 }]);
    });
    it('27 three runes and three moonstones cost 137 G from separate blocks totaling 120 G base', () => {
      expect(runScenario(scenario([quote({ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' })], 0)).results).toEqual([{ premium: 137 }]);
    });
    it('28 cursed sword plus plain amulet costs 231 G; curse applies only to the sword', () => {
      expect(runScenario(scenario([quote({ type: 'sword', cursed: true }, { type: 'amulet' })], 0)).results).toEqual([{ premium: 231 }]);
    });
    it('29 high enchantment on just the sword adds 30 G while loyalty uses the 160 G policy base: 179 G', () => {
      expect(runScenario(scenario([quote({ type: 'sword', enchantment: 5 }, { type: 'amulet' })], 2)).results).toEqual([{ premium: 179 }]);
    });
    it('30 enchantment 4 has no surcharge on a plain sword: 115 G', () => {
      expect(runScenario(scenario([quote({ type: 'sword', enchantment: 4 })], 0)).results).toEqual([{ premium: 115 }]);
    });
    it('31 cursed enchantment 4 sword has only the curse surcharge: 165 G', () => {
      expect(runScenario(scenario([quote({ type: 'sword', cursed: true, enchantment: 4 })], 0)).results).toEqual([{ premium: 165 }]);
    });
    it('32 loyal customer second contract for cursed enchantment 7 sword costs 160 G', () => {
      const enchanted = quote({ type: 'sword', material: 'steel', cursed: true, enchantment: 7 });
      expect(runScenario(scenario([quote({ type: 'sword' }), enchanted], 3)).results).toEqual([
        { premium: 95 }, { premium: 160 },
      ]);
    });
    it('33 rune damage of 200 G pays 100 G with 400 G remaining', () => {
      const policy = quote({ type: 'rune' });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'rune', amount: 200 })])).results.at(-1)).toEqual({
        payout: 100, remainingCap: 400,
      });
    });
    it('34 moonstone damage of 200 G pays 100 G with 400 G remaining', () => {
      const policy = quote({ type: 'moonstone' });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'moonstone', amount: 200 })])).results.at(-1)).toEqual({
        payout: 100, remainingCap: 400,
      });
    });
    it('35 staff damage of 200 G pays 100 G with 1500 G remaining', () => {
      const policy = quote({ type: 'staff' });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'staff', amount: 200 })])).results.at(-1)).toEqual({
        payout: 100, remainingCap: 1500,
      });
    });
    it('36 potion damage of 200 G pays 100 G with 700 G remaining', () => {
      const policy = quote({ type: 'potion' });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'potion', amount: 200 })])).results.at(-1)).toEqual({
        payout: 100, remainingCap: 700,
      });
    });
    it('37 dragon sword at enchantment 9 pays 400 G with 1600 G remaining', () => {
      const policy = quote({ type: 'sword', material: 'dragon', enchantment: 9 });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 1000 })])).results.at(-1)).toEqual({
        payout: 400, remainingCap: 1600,
      });
    });
    it('38 dragon sword at enchantment 5 with 800 G damage pays 700 G with 1300 G remaining', () => {
      const policy = quote({ type: 'sword', material: 'dragon', enchantment: 5 });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 800 })])).results.at(-1)).toEqual({
        payout: 700, remainingCap: 1300,
      });
    });
    it('39 steel sword at enchantment 9 pays 400 G with 1600 G remaining', () => {
      const policy = quote({ type: 'sword', material: 'steel', enchantment: 9 });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 1000 })])).results.at(-1)).toEqual({
        payout: 400, remainingCap: 1600,
      });
    });
    it('40 two sword damage entries take separate deductibles and share a 4000 G cap: payout 600 G, remaining 3400 G', () => {
      const policy = quote({ type: 'sword' }, { type: 'sword' });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 })])).results.at(-1)).toEqual({
        payout: 600, remainingCap: 3400,
      });
    });
    it('41 cursed sword premium is 165 G but its cap is 2000 G', () => {
      const policy = quote({ type: 'sword', cursed: true });
      expect(runScenario(scenario([policy, claim(0)])).results).toEqual([
        { premium: 165 }, { payout: 0, remainingCap: 2000 },
      ]);
    });
    it('42 sword and three runes have a 3500 G cap despite the block discount', () => {
      const policy = quote({ type: 'sword' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' });
      expect(runScenario(scenario([policy, claim(0)])).results.at(-1)).toEqual({
        payout: 0, remainingCap: 3500,
      });
    });
    it('43 a 350.5 G payout rounds down to 350 G', () => {
      const policy = quote({ type: 'sword', enchantment: 8 });
      expect(runScenario(scenario([policy, claim(0, { itemType: 'sword', amount: 901 })])).results.at(-1)).toEqual({
        payout: 350, remainingCap: 1650,
      });
    });
    it('44 rejects unknown damage type with nonzero CLI exit, stderr and no stdout results', () => {
      const output = runCli(scenario([quote({ type: 'sword' }), claim(0, { itemType: 'broomstick', amount: 500 })]));
      expect(output.status).not.toBe(0);
      expect(output.stderr.trim()).not.toBe('');
      expect(output.stdout).toBe('');
    });
    it('45 schema example returns premium 59 G and payout 100 G with 1100 G remaining', () => {
      const output = runCli({
        customer: { yearsWithMHPCO: 5 },
        steps: [quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }),
          claim(0, { itemType: 'amulet', amount: 200 })],
      });
      expect(output.status).toBe(0);
      expect(JSON.parse(output.stdout)).toEqual({ results: [
        { premium: 59 }, { payout: 100, remainingCap: 1100 },
      ] });
    });
    it('46 claims reference quote step indices, with distinct caps and no follow-up discount triggered by a claim', () => {
      const firstClaim = claim(0, { itemType: 'sword', amount: 500 });
      const secondClaim = claim(2, { itemType: 'amulet', amount: 200 });
      const steps = [quote({ type: 'sword' }), firstClaim, quote({ type: 'amulet' }), secondClaim, firstClaim];
      expect(runScenario(scenario(steps)).results).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 400, remainingCap: 1200 },
      ]);
    });
    it('47 plain sword below loyalty threshold costs 115 G at one year', () => {
      expect(runScenario(scenario([quote({ type: 'sword' })], 1)).results).toEqual([{ premium: 115 }]);
    });
    it('48 two separate fractional claims deduct only rounded payouts from the cap: 350 G then 350 G, remaining 1300 G', () => {
      const loss = claim(0, { itemType: 'sword', amount: 901 });
      const policy = quote({ type: 'sword', enchantment: 8 });
      expect(runScenario(scenario([policy, loss, loss])).results.slice(1)).toEqual([
        { payout: 350, remainingCap: 1650 }, { payout: 350, remainingCap: 1300 },
      ]);
    });
  });
});
