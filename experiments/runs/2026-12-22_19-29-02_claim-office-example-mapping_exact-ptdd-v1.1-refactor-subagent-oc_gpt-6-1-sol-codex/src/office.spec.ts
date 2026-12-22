import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { claim, createPolicy, quote } from './office.js';

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: 'utf8',
  });
}

describe('MHPCO claim office', () => {
  it('01 empty items cost only the 5 G fee', () => {
    expect(quote([])).toBe(5);
  });
  it('02 sword base 100 yields premium 115 G', () => {
    expect(quote([{ type: 'sword' }])).toBe(115);
  });
  it('03 amulet base 60 yields premium 71 G', () => {
    expect(quote([{ type: 'amulet' }])).toBe(71);
  });
  it('04 staff base 80 yields premium 93 G', () => {
    expect(quote([{ type: 'staff' }])).toBe(93);
  });
  it('05 potion base 40 yields premium 49 G', () => {
    expect(quote([{ type: 'potion' }])).toBe(49);
  });
  it('06 rune base 25 yields premium 33 G', () => {
    expect(quote([{ type: 'rune' }])).toBe(33);
  });
  it('07 moonstone base 25 yields premium 33 G', () => {
    expect(quote([{ type: 'moonstone' }])).toBe(33);
  });
  it('08 two runes base 50 yield premium 60 G', () => {
    expect(quote([{ type: 'rune' }, { type: 'rune' }])).toBe(60);
  });
  it('09 exactly three runes base 60 yield premium 71 G', () => {
    expect(quote(Array.from({ length: 3 }, () => ({ type: 'rune' })))).toBe(71);
  });
  it('10 four runes base 100 yield premium 115 G', () => {
    expect(quote(Array.from({ length: 4 }, () => ({ type: 'rune' })))).toBe(115);
  });
  it('11 seven runes base 175 yield 197.5 rounded up to 198 G', () => {
    expect(quote(Array.from({ length: 7 }, () => ({ type: 'rune' })))).toBe(198);
  });
  it('12 two runes and one moonstone base 75 yield premium 88 G', () => {
    expect(quote([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(88);
  });
  it('13 three runes and three moonstones base 120 yield premium 137 G', () => {
    expect(quote(['rune', 'moonstone'].flatMap(type => Array.from({ length: 3 }, () => ({ type }))))).toBe(137);
  });
  it('14 newcomer cursed steel sword enchantment 3 costs 165 G', () => {
    expect(quote([{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }])).toBe(165);
  });
  it('15 cursed sword and plain amulet add only 50 curse G, premium 231 G', () => {
    expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231);
  });
  it('16 sword enchantment exactly 5 costs 145 G', () => {
    expect(quote([{ type: 'sword', enchantment: 5 }])).toBe(145);
  });
  it('17 cursed sword enchantment 5 stacks surcharges, premium 195 G', () => {
    expect(quote([{ type: 'sword', enchantment: 5, cursed: true }])).toBe(195);
  });
  it('18 sword enchantment 4 has no surcharge, premium 115 G', () => {
    expect(quote([{ type: 'sword', enchantment: 4 }])).toBe(115);
    expect(quote([{ type: 'sword', enchantment: 4, cursed: true }])).toBe(165);
  });
  it('19 exactly two customer years give loyalty, premium 95 G', () => {
    expect(quote([{ type: 'sword' }], 2)).toBe(95);
  });
  it('20 one customer year gives no loyalty, premium 115 G', () => {
    expect(quote([{ type: 'sword' }], 1)).toBe(115);
  });
  it('21 second contract still has first-insurance surcharge, premium 100 G', () => {
    expect(quote([{ type: 'sword' }], 0, true)).toBe(100);
  });
  it('22 three-year customer second cursed enchantment-7 sword costs 160 G', () => {
    expect(quote([{ type: 'sword', material: 'steel', enchantment: 7, cursed: true }], 3, true)).toBe(160);
  });
  it('23 policy-wide modifiers use base 160, not risk-adjusted base, premium 205 G', () => {
    expect(quote([{ type: 'sword', cursed: true, enchantment: 5 }, { type: 'amulet' }], 2, true)).toBe(205);
  });
  it('24 fractional modifier amounts survive until final premium rounding, 63 G', () => {
    expect(quote([{ type: 'rune', cursed: true, enchantment: 5 }, { type: 'rune' }], 2, true)).toBe(63);
  });
  it('25 sword insurance value 1000 gives cap 2000 G', () => {
    expect(claim(createPolicy([{ type: 'sword' }]), [])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('26 amulet insurance value 600 gives cap 1200 G', () => {
    expect(claim(createPolicy([{ type: 'amulet' }]), [])).toEqual({ payout: 0, remainingCap: 1200 });
  });
  it('27 staff insurance value 800 gives cap 1600 G', () => {
    expect(claim(createPolicy([{ type: 'staff' }]), [])).toEqual({ payout: 0, remainingCap: 1600 });
  });
  it('28 potion insurance value 400 gives cap 800 G', () => {
    expect(claim(createPolicy([{ type: 'potion' }]), [])).toEqual({ payout: 0, remainingCap: 800 });
  });
  it('29 rune insurance value 250 gives cap 500 G', () => {
    expect(claim(createPolicy([{ type: 'rune' }]), [])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it('30 moonstone insurance value 250 gives cap 500 G', () => {
    expect(claim(createPolicy([{ type: 'moonstone' }]), [])).toEqual({ payout: 0, remainingCap: 500 });
  });
  it('31 regular steel enchantment-3 sword damage 500 pays 400 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'steel', enchantment: 3 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('32 rune damage 200 pays 100 G without special clauses', () => {
    expect(claim(createPolicy([{ type: 'rune' }]), [{ itemType: 'rune', amount: 200 }]))
      .toEqual({ payout: 100, remainingCap: 400 });
  });
  it('33 dragon sword enchantment exactly 8 damage 1000 pays 400 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 8 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('34 dragon sword enchantment 9 damage 1000 pays 400 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 9 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('35 dragon sword enchantment 5 damage 800 pays 700 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'dragon', enchantment: 5 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
  });
  it('36 steel sword enchantment 9 damage 1000 pays 400 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'steel', enchantment: 9 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('37 sword 500 and amulet 300 damage pay 600 G with separate deductibles', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'amulet' }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('38 two swords have cap 4000 G and separate damage deductibles', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'sword' }]);
    expect(claim(policy, [])).toEqual({ payout: 0, remainingCap: 4000 });
    expect(claim(policy, [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 3400 });
  });
  it('39 sword and amulet insurance sum 1600 gives cap 3200 G', () => {
    expect(claim(createPolicy([{ type: 'sword' }, { type: 'amulet' }]), []))
      .toEqual({ payout: 0, remainingCap: 3200 });
  });
  it('40 cursed sword premium 165 does not raise cap above 2000 G', () => {
    const items = [{ type: 'sword', cursed: true }];
    expect(quote(items)).toBe(165);
    expect(claim(createPolicy(items), [])).toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('41 sword and three-rune block insurance sum 1750 gives cap 3500 G', () => {
    const items = [{ type: 'sword' }, ...Array.from({ length: 3 }, () => ({ type: 'rune' }))];
    expect(claim(createPolicy(items), [])).toEqual({ payout: 0, remainingCap: 3500 });
  });
  it('42 successive sword claims pay 1400 then 600 G and exhaust cap', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const damages = [{ itemType: 'sword', amount: 1500 }];
    expect(claim(policy, damages)).toEqual({ payout: 1400, remainingCap: 600 });
    expect(claim(policy, damages)).toEqual({ payout: 600, remainingCap: 0 });
    expect(claim(policy, damages)).toEqual({ payout: 0, remainingCap: 0 });
  });
  it('43 high enchantment damage 901 yields 350.5 rounded down to 350 G', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 8 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 901 }])).toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('44 fractional item payouts round only after summing, payout 701 G', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 8 }, { type: 'amulet', enchantment: 9 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 901 }, { itemType: 'amulet', amount: 901 }]))
      .toEqual({ payout: 701, remainingCap: 2499 });
  });
  it('45 damage below deductible pays zero, never a negative payout', () => {
    expect(claim(createPolicy([{ type: 'sword' }]), [{ itemType: 'sword', amount: 50 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
  });
  it('46 CLI unknown quote type exits nonzero, stderr description, empty stdout', () => {
    const result = cli([{ op: 'quote', items: [{ type: 'broomstick' }] }]);
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('47 CLI uninsured amulet rejects whole claim with nonzero status and stderr', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages: [
        { itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 },
      ] } },
    ]);
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('48 CLI unknown damage type rejects with nonzero status and stderr', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'broomstick', amount: 200 }] } },
    ]);
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('49 CLI negative damage -200 rejects with nonzero status and stderr', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -200 }] } },
    ]);
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('50 CLI excess sword damages reject whole claim with nonzero status', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages: [
        { itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 },
      ] } },
    ]);
    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(result.stderr.trim()).not.toBe('');
    expect(result.stdout).toBe('');
  });
  it('51 CLI schema example returns premium 59, payout 100, remainingCap 1100 G', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
    ], 5);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it('52 CLI claims reference quote step indices, not quote ordinals, caps stay independent', () => {
    const result = cli([
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
      { op: 'quote', items: [{ type: 'sword', material: 'steel', cursed: true, enchantment: 7 }] },
      { op: 'claim', policy: 2, incident: { cause: 'dragon attack', damages: [{ itemType: 'sword', amount: 1000 }] } },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
    ], 3);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [
      { premium: 95 }, { payout: 1400, remainingCap: 600 }, { premium: 160 },
      { payout: 900, remainingCap: 1100 }, { payout: 600, remainingCap: 0 },
    ] });
  });
});
