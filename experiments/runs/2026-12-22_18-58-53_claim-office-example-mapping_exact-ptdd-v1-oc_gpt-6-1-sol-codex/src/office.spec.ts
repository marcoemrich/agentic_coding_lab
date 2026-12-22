import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { basePremium, claim, createPolicy, processScenario, quotePremium } from './office.js';

function runCli(scenario: unknown) {
  return spawnSync('./claim-office', { encoding: 'utf8', input: JSON.stringify(scenario) });
}

function expectRejected(result: ReturnType<typeof runCli>) {
  expect(result.error).toBeUndefined();
  expect(result.status).not.toBe(0);
  expect(result.stderr.trim()).not.toBe('');
  expect(result.stdout).toBe('');
}

describe('MHPCO claim office', () => {
  it('01 empty item list costs only the 5 G processing fee', () => {
    expect(quotePremium([], 0, 0)).toBe(5);
  });
  it('02 main-item base premiums are sword 100, amulet 60, staff 80, potion 40 G', () => {
    for (const [type, premium] of [['sword', 100], ['amulet', 60], ['staff', 80], ['potion', 40]] as const) {
      expect(basePremium([{ type }])).toBe(premium);
    }
  });
  it('03 rune and moonstone base premiums are 25 G each; two runes cost 50 G', () => {
    expect(basePremium([{ type: 'rune' }])).toBe(25);
    expect(basePremium([{ type: 'moonstone' }])).toBe(25);
    expect(basePremium([{ type: 'rune' }, { type: 'rune' }])).toBe(50);
  });
  it('04 exactly three runes cost 60 G base, but four cost 100 and seven 175 G', () => {
    for (const [count, premium] of [[3, 60], [4, 100], [7, 175]]) {
      expect(basePremium(Array.from({ length: count }, () => ({ type: 'rune' })))).toBe(premium);
    }
  });
  it('05 alike means exact type: mixed triple costs 75 G, separate triples 120 G', () => {
    expect(basePremium([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toBe(75);
    expect(basePremium(['rune', 'rune', 'rune', 'moonstone', 'moonstone', 'moonstone'].map(type => ({ type })))).toBe(120);
  });
  it('06 every quote adds a 10 percent first-insurance surcharge: sword 115 G', () => {
    expect(quotePremium([{ type: 'sword' }], 0, 0)).toBe(115);
  });
  it('07 cursed sword adds 50 G: newcomer premium 165 G', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, material: 'steel', enchantment: 3 }], 0, 0)).toBe(165);
  });
  it('08 enchantment 5 adds 30 G, enchantment 4 does not: premiums 145 and 115 G', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 5 }], 0, 0)).toBe(145);
    expect(quotePremium([{ type: 'sword', enchantment: 4, cursed: false }], 0, 0)).toBe(115);
    expect(quotePremium([{ type: 'sword', enchantment: 4, cursed: true }], 0, 0)).toBe(165);
  });
  it('09 curse and enchantment 5 stack additively: premium 195 G', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, enchantment: 5 }], 0, 0)).toBe(195);
  });
  it('10 loyalty starts at exactly two years: sword premiums 95 G versus 115 G', () => {
    expect(quotePremium([{ type: 'sword' }], 2, 0)).toBe(95);
    expect(quotePremium([{ type: 'sword' }], 1, 0)).toBe(115);
  });
  it('11 follow-up contracts discount base by 15 percent and retain first-insurance surcharge: 100 G', () => {
    expect(quotePremium([{ type: 'sword' }], 0, 1)).toBe(100);
    expect(quotePremium([{ type: 'sword' }], 0, 2)).toBe(100);
  });
  it('12 cursed sword plus plain amulet adds only 50 G curse: premium 231 G', () => {
    const items = [{ type: 'sword', cursed: true }, { type: 'amulet' }];
    expect(basePremium(items)).toBe(160);
    expect(quotePremium(items, 0, 0)).toBe(231);
  });
  it('13 enchanted sword plus plain amulet adds only 30 G enchantment: premium 211 G', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 5 }, { type: 'amulet' }], 0, 0)).toBe(211);
  });
  it('14 long-standing second quote for cursed enchantment-7 sword costs 160 G', () => {
    expect(quotePremium([{ type: 'sword', cursed: true, material: 'steel', enchantment: 7 }], 3, 1)).toBe(160);
  });
  it('15 premium 197.5 rounds up to 198 G, retaining intermediate fractions', () => {
    expect(quotePremium(Array.from({ length: 7 }, () => ({ type: 'rune' })), 0, 0)).toBe(198);
    expect(quotePremium([{ type: 'rune', cursed: true }, { type: 'moonstone', enchantment: 5 }], 0, 0)).toBe(80);
  });
  it('16 regular steel enchantment-3 sword damage 500 pays 400 G, remaining cap 1600 G', () => {
    const policy = createPolicy([{ type: 'sword', material: 'steel', enchantment: 3 }]);
    expect(claim(policy, [{ itemType: 'sword', amount: 500 }])).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('17 each main-item insurance value independently sets twice-value cap: 2000,1200,1600,800 G', () => {
    for (const [type, remainingCap] of [['sword', 2000], ['amulet', 1200], ['staff', 1600], ['potion', 800]] as const) {
      expect(claim(createPolicy([{ type }]), [])).toEqual({ payout: 0, remainingCap });
    }
  });
  it('18 rune and moonstone values are each 250 G: damage 200 pays 100 G, cap remaining 400 G', () => {
    for (const type of ['rune', 'moonstone']) {
      expect(claim(createPolicy([{ type }]), [{ itemType: type, amount: 200 }])).toEqual({ payout: 100, remainingCap: 400 });
    }
  });
  it('19 dragon sword enchantment 5 damage 800 pays 700 G', () => {
    expect(claim(createPolicy([{ type: 'sword', material: 'dragon', enchantment: 5 }]),
      [{ itemType: 'sword', amount: 800 }])).toEqual({ payout: 700, remainingCap: 1300 });
  });
  it('20 enchantment 8 and 9 halve damage before deductible, overriding dragon: payout 400 G', () => {
    for (const [material, enchantment] of [['dragon', 8], ['dragon', 9], ['steel', 9]] as const) {
      expect(claim(createPolicy([{ type: 'sword', material, enchantment }]),
        [{ itemType: 'sword', amount: 1000 }])).toEqual({ payout: 400, remainingCap: 1600 });
    }
    expect(claim(createPolicy([{ type: 'sword', enchantment: 7 }]),
      [{ itemType: 'sword', amount: 1000 }]).payout).toBe(900);
  });
  it('21 dragon attack sword damage 500 plus amulet 300 pays 600 G with separate deductibles', () => {
    expect(claim(createPolicy([{ type: 'sword' }, { type: 'amulet' }]),
      [{ itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 2600 });
  });
  it('22 damage below deductible never produces negative payout: 0 G', () => {
    expect(claim(createPolicy([{ type: 'sword' }]), [{ itemType: 'sword', amount: 50 }]))
      .toEqual({ payout: 0, remainingCap: 2000 });
    expect(claim(createPolicy([{ type: 'sword' }, { type: 'amulet' }]),
      [{ itemType: 'sword', amount: 50 }, { itemType: 'amulet', amount: 300 }]).payout).toBe(200);
  });
  it('23 payout 350.5 rounds down to 350 G', () => {
    expect(claim(createPolicy([{ type: 'sword', enchantment: 8 }]), [{ itemType: 'sword', amount: 901 }]))
      .toEqual({ payout: 350, remainingCap: 1650 });
  });
  it('24 fractional item reimbursements sum before final payout rounding: 701 G', () => {
    expect(claim(createPolicy([{ type: 'sword', enchantment: 8 }, { type: 'amulet', enchantment: 9 }]),
      [{ itemType: 'sword', amount: 901 }, { itemType: 'amulet', amount: 901 }]))
      .toEqual({ payout: 701, remainingCap: 2499 });
  });
  it('25 two swords have cap 4000 G and each damage entry gets its own deductible', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'sword' }]);
    expect(policy.remainingCap).toBe(4000);
    expect(claim(policy, [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 }]))
      .toEqual({ payout: 600, remainingCap: 3400 });
  });
  it('26 sword plus amulet insurance sum 1600 G sets cap 3200 G', () => {
    expect(claim(createPolicy([{ type: 'sword' }, { type: 'amulet' }]), []))
      .toEqual({ payout: 0, remainingCap: 3200 });
  });
  it('27 cursed premium 165 G does not raise sword cap beyond 2000 G', () => {
    const items = [{ type: 'sword', cursed: true }];
    expect(quotePremium(items, 0, 0)).toBe(165);
    expect(createPolicy(items).remainingCap).toBe(2000);
  });
  it('28 sword plus three-rune block has insurance sum 1750 G and cap 3500 G', () => {
    const items = ['sword', 'rune', 'rune', 'rune'].map(type => ({ type }));
    expect(basePremium(items)).toBe(160);
    expect(createPolicy(items).remainingCap).toBe(3500);
  });
  it('29 successive sword claims pay 1400 then 600 then 0 G, exhausting cap 2000 G', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const damages = [{ itemType: 'sword', amount: 1500 }];
    expect(claim(policy, damages)).toEqual({ payout: 1400, remainingCap: 600 });
    expect(claim(policy, damages)).toEqual({ payout: 600, remainingCap: 0 });
    expect(claim(policy, damages)).toEqual({ payout: 0, remainingCap: 0 });
  });
  it('30 claims reference quote step indices, not quote ordinal, and policies have independent caps', () => {
    expect(processScenario({ customer: { yearsWithMHPCO: 3 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
      { op: 'quote', items: [{ type: 'sword', material: 'steel', cursed: true, enchantment: 7 }] },
      { op: 'claim', policy: 2, incident: { cause: 'dragon attack', damages: [{ itemType: 'sword', amount: 500 }] } },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 1500 }] } },
    ] })).toEqual({ results: [
      { premium: 95 }, { payout: 1400, remainingCap: 600 }, { premium: 160 },
      { payout: 400, remainingCap: 1600 }, { payout: 600, remainingCap: 0 },
    ] });
  });
  it('31 duplicate-type items with different enchantments match damages in quote order', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 8 }, { type: 'sword', enchantment: 3 }]);
    const damages = [{ itemType: 'sword', amount: 1000 }, { itemType: 'sword', amount: 1000 }];
    expect(claim(policy, damages)).toEqual({ payout: 1300, remainingCap: 2700 });
    expect(claim(policy, damages)).toEqual({ payout: 1300, remainingCap: 1400 });
    const unequalDamages = [{ itemType: 'sword', amount: 1000 }, { itemType: 'sword', amount: 600 }];
    expect(claim(createPolicy(policy.items), unequalDamages).payout).toBe(900);
    expect(claim(createPolicy([...policy.items].reverse()), unequalDamages).payout).toBe(1100);
  });
  it('32 claim-office stdin/stdout CLI emits ordered integer results for the schema example', () => {
    const result = spawnSync('./claim-office', { encoding: 'utf8', input: JSON.stringify({
      customer: { yearsWithMHPCO: 5 }, steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
      ],
    }) });
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }] });
  });
  it('33 unknown quote type exits nonzero, explains error on stderr, writes no stdout results', () => {
    for (const type of ['broomstick', 'toString', '__proto__']) {
      expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'quote', items: [{ type }] },
      ] }));
    }
  });
  it('34 uninsured or unknown damage type exits nonzero and explains error on stderr', () => {
    for (const itemType of ['amulet', 'broomstick']) {
      expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType, amount: 500 }] } },
      ] }));
    }
  });
  it('35 excess damage entries reject the whole claim with nonzero CLI status', () => {
    const damages = [{ itemType: 'sword', amount: 500 }, { itemType: 'sword', amount: 300 }];
    expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'dragon attack', damages } },
    ] }));
    const policy = createPolicy([{ type: 'sword' }]);
    expect(() => claim(policy, damages)).toThrow();
    expect(policy.remainingCap).toBe(2000);
    expect(claim(policy, damages.slice(0, 1))).toEqual({ payout: 400, remainingCap: 1600 });
  });
  it('36 negative damage amount -200 exits nonzero and explains error on stderr', () => {
    expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: -200 }] } },
    ] }));
    const policy = createPolicy([{ type: 'sword' }, { type: 'amulet' }]);
    expect(() => claim(policy, [{ itemType: 'sword', amount: 500 }, { itemType: 'amulet', amount: -200 }])).toThrow();
    expect(policy.remainingCap).toBe(3200);
  });
  it('37 malformed JSON or non-earlier quote reference exits nonzero with stderr (chosen rejection contract)', () => {
    expectRejected(spawnSync('./claim-office', { encoding: 'utf8', input: '{' }));
    for (const policy of [-1, 1, 2]) {
      expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
        { op: 'quote', items: [{ type: 'sword' }] },
        { op: 'claim', policy, incident: { cause: 'fire', damages: [] } },
        { op: 'quote', items: [{ type: 'amulet' }] },
      ] }));
    }
    expectRejected(runCli({ customer: { yearsWithMHPCO: 0 }, steps: [
      { op: 'quote', items: [{ type: 'sword' }] },
      { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [] } },
      { op: 'claim', policy: 1, incident: { cause: 'fire', damages: [] } },
    ] }));
  });
});
