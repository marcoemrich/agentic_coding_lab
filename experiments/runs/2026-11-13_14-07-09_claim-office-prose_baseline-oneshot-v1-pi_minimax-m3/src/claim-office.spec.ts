import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  claim,
  quote,
  runScenario,
  ClaimOfficeError,
  type Scenario,
} from './claim-office.js';

const SCENARIO_DIR = join(process.cwd(), 'tests', 'scenarios');

describe('verification scenarios', () => {
  const inputs = readdirSync(SCENARIO_DIR)
    .filter((name) => name.endsWith('.input.json'))
    .sort();

  it('finds the scenarios', () => {
    expect(inputs.length).toBeGreaterThan(0);
  });

  for (const name of inputs) {
    const base = name.replace('.input.json', '');
    it(`passes scenario ${base}`, () => {
      const input = JSON.parse(
        readFileSync(join(SCENARIO_DIR, name), 'utf8'),
      ) as Scenario;
      const expected = JSON.parse(
        readFileSync(join(SCENARIO_DIR, `${base}.expected.json`), 'utf8'),
      );
      expect(runScenario(input)).toEqual(expected);
    });
  }
});

describe('quoting a premium', () => {
  const newcomer = { yearsWithMHPCO: 0 };

  it('prices the main items of the price list', () => {
    expect(quote([{ type: 'sword' }], newcomer, 1).premium).toBe(115);
    expect(quote([{ type: 'amulet' }], newcomer, 1).premium).toBe(71);
    expect(quote([{ type: 'staff' }], newcomer, 1).premium).toBe(93);
    expect(quote([{ type: 'potion' }], newcomer, 1).premium).toBe(49);
  });

  it('prices a building block of exactly 3 alike components at 60 G', () => {
    expect(quote([{ type: 'rune' }], newcomer, 1).premium).toBe(33);
    expect(quote([{ type: 'rune' }, { type: 'rune' }], newcomer, 1).premium).toBe(60);
    expect(
      quote([{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }], newcomer, 1)
        .premium,
    ).toBe(71);
    expect(
      quote(
        [
          { type: 'rune' },
          { type: 'rune' },
          { type: 'rune' },
          { type: 'rune' },
        ],
        newcomer,
        1,
      ).premium,
    ).toBe(115);
    expect(
      quote(
        [
          { type: 'rune' },
          { type: 'rune' },
          { type: 'rune' },
          { type: 'moonstone' },
          { type: 'moonstone' },
          { type: 'moonstone' },
        ],
        newcomer,
        1,
      ).premium,
    ).toBe(137);
  });

  it('does not build a block from different component types', () => {
    expect(
      quote(
        [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }],
        newcomer,
        1,
      ).premium,
    ).toBe(88);
  });

  it('adds a 50 % curse surcharge to the cursed item only', () => {
    expect(
      quote(
        [
          { type: 'sword', material: 'steel', enchantment: 3, cursed: true },
          { type: 'amulet', material: 'silver', enchantment: 2, cursed: false },
        ],
        newcomer,
        1,
      ).premium,
    ).toBe(231);
  });

  it('adds a 30 % surcharge from enchantment level 5 on', () => {
    expect(quote([{ type: 'sword', enchantment: 4 }], newcomer, 1).premium).toBe(115);
    expect(quote([{ type: 'sword', enchantment: 5 }], newcomer, 1).premium).toBe(145);
  });

  it('gives long-standing customers a 20 % loyalty discount', () => {
    expect(quote([{ type: 'potion' }], { yearsWithMHPCO: 2 }, 1).premium).toBe(41);
    expect(quote([{ type: 'potion' }], { yearsWithMHPCO: 1 }, 1).premium).toBe(49);
  });

  it('gives a 15 % discount on every contract after the first', () => {
    expect(quote([{ type: 'potion' }], { yearsWithMHPCO: 0 }, 2).premium).toBe(43);
  });

  it('charges the 5 G processing fee for an empty list of items', () => {
    expect(quote([], newcomer, 1).premium).toBe(5);
  });

  it('rounds the premium up in the office favour', () => {
    expect(
      quote(
        [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }],
        newcomer,
        1,
      ).premium,
    ).toBe(88);
  });

  it('refuses unknown item types', () => {
    expect(() => quote([{ type: 'broomstick' }], newcomer, 1)).toThrow(
      ClaimOfficeError,
    );
  });
});

describe('processing claims', () => {
  it('reimburses in full and subtracts the deductible per damaged item', () => {
    const { policy } = quote(
      [
        { type: 'sword', material: 'steel', enchantment: 3 },
        { type: 'amulet', material: 'silver', enchantment: 2 },
      ],
      { yearsWithMHPCO: 0 },
      1,
    );
    expect(
      claim(policy, {
        cause: 'dragon attack',
        damages: [
          { itemType: 'sword', amount: 500 },
          { itemType: 'amulet', amount: 300 },
        ],
      }),
    ).toEqual({ payout: 600, remainingCap: 2600 });
  });

  it('reimburses half of the damage of highly enchanted items', () => {
    const { policy } = quote([{ type: 'sword', enchantment: 9 }], { yearsWithMHPCO: 0 }, 1);
    expect(
      claim(policy, { cause: 'fire', damages: [{ itemType: 'sword', amount: 1000 }] }),
    ).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('reimburses dragon material in full', () => {
    const { policy } = quote([{ type: 'sword', material: 'dragon', enchantment: 3 }], { yearsWithMHPCO: 0 }, 1);
    expect(
      claim(policy, { cause: 'fall', damages: [{ itemType: 'sword', amount: 800 }] }),
    ).toEqual({ payout: 700, remainingCap: 1300 });
  });

  it('lets the 50 % clause win over the dragon material clause', () => {
    const { policy } = quote([{ type: 'sword', material: 'dragon', enchantment: 9 }], { yearsWithMHPCO: 0 }, 1);
    expect(
      claim(policy, { cause: 'spell mishap', damages: [{ itemType: 'sword', amount: 1000 }] }),
    ).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('caps the total payout at twice the insurance sum', () => {
    const { policy } = quote([{ type: 'sword', enchantment: 3 }], { yearsWithMHPCO: 0 }, 1);
    expect(
      claim(policy, { cause: 'fall', damages: [{ itemType: 'sword', amount: 1500 }] }),
    ).toEqual({ payout: 1400, remainingCap: 600 });
    expect(
      claim(policy, { cause: 'second fall', damages: [{ itemType: 'sword', amount: 1500 }] }),
    ).toEqual({ payout: 600, remainingCap: 0 });
  });

  it('refuses damage of items that are not covered', () => {
    const { policy } = quote([{ type: 'sword' }], { yearsWithMHPCO: 0 }, 1);
    expect(() =>
      claim(policy, { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] }),
    ).toThrow(ClaimOfficeError);
  });

  it('refuses more damage entries than covered items', () => {
    const { policy } = quote([{ type: 'sword' }], { yearsWithMHPCO: 0 }, 1);
    expect(() =>
      claim(policy, {
        cause: 'dragon attack',
        damages: [
          { itemType: 'sword', amount: 100 },
          { itemType: 'sword', amount: 100 },
        ],
      }),
    ).toThrow(ClaimOfficeError);
  });

  it('refuses negative damage amounts', () => {
    const { policy } = quote([{ type: 'sword' }], { yearsWithMHPCO: 0 }, 1);
    expect(() =>
      claim(policy, { cause: 'fire', damages: [{ itemType: 'sword', amount: -200 }] }),
    ).toThrow(ClaimOfficeError);
  });
});
