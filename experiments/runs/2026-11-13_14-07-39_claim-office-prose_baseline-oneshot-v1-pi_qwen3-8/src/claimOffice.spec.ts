import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { runScenario, type QuoteResult, type Scenario, type ScenarioOutput } from './claimOffice.js';

function scenario(partial: Omit<Scenario, 'customer'> & { years?: number }): Scenario {
  return {
    customer: { yearsWithMHPCO: partial.years ?? 0 },
    steps: partial.steps,
  };
}

function quotePremium(result: ScenarioOutput, i = 0): number {
  return (result.results[i] as QuoteResult).premium;
}

describe('quoting — base premiums', () => {
  it('quotes a sword with the 10 % initial assessment surcharge for a new customer', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'sword' }] }],
      }),
    );
    // 100 * 1.10 = 110, + 5 fee
    expect(quotePremium(out)).toBe(115);
  });

  it('quotes amulet, staff and potion at their base premiums', () => {
    for (const [type, expected] of [
      ['amulet', 66 + 5],
      ['staff', 88 + 5],
      ['potion', 44 + 5],
    ] as const) {
      const out = runScenario(
        scenario({ steps: [{ op: 'quote', items: [{ type }] }] }),
      );
      expect(quotePremium(out), type).toBe(expected);
    }
  });

  it('prices components at 25 G each', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'moonstone' }] }],
      }),
    );
    // (25 + 25) * 1.10 = 55, + 5 fee
    expect(quotePremium(out)).toBe(60);
  });

  it('offers a building block of 3 alike components at 60 G', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
      }),
    );
    // 60 * 1.10 = 66, + 5 fee
    expect(quotePremium(out)).toBe(71);
  });

  it('does not mix component types into one block', () => {
    const out = runScenario(
      scenario({
        steps: [
          {
            op: 'quote',
            items: [{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }],
          },
        ],
      }),
    );
    // 75 * 1.10 = 82.5 -> 83, + 5 fee
    expect(quotePremium(out)).toBe(88);
  });

  it('prices four alike components as one block plus one single component', () => {
    const out = runScenario(
      scenario({
        steps: [
          {
            op: 'quote',
            items: Array.from({ length: 4 }, () => ({ type: 'moonstone' })),
          },
        ],
      }),
    );
    // 60 + 25 = 85, * 1.10 = 93.5 -> 94, + 5 fee
    expect(quotePremium(out)).toBe(99);
  });
});

describe('quoting — risk surcharges', () => {
  it('adds a 50 % surcharge for cursed items', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true }] }],
      }),
    );
    // 100 * 1.5 * 1.10 = 165, + 5 fee
    expect(quotePremium(out)).toBe(170);
  });

  it('adds a 30 % surcharge for enchantment level >= 5', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 5 }] }],
      }),
    );
    // 100 * 1.3 * 1.10 = 143, + 5 fee
    expect(quotePremium(out)).toBe(148);
  });

  it('does not add the enchantment surcharge below level 5', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 4 }] }],
      }),
    );
    expect(quotePremium(out)).toBe(115);
  });

  it('stacks cursed and highly enchanted surcharges', () => {
    const out = runScenario(
      scenario({
        steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true, enchantment: 7 }] }],
      }),
    );
    // 100 * 1.8 * 1.10 = 198, + 5 fee
    expect(quotePremium(out)).toBe(203);
  });
});

describe('quoting — customer modifiers', () => {
  it('grants a 20 % loyalty discount from 2 years of business', () => {
    const out = runScenario(
      scenario({
        years: 2,
        steps: [{ op: 'quote', items: [{ type: 'sword' }] }],
      }),
    );
    // 100 * 0.8 * 0.85 = 68, + 5 fee
    expect(quotePremium(out)).toBe(73);
  });

  it('grants a 15 % discount on every contract after the first', () => {
    const out = runScenario(
      scenario({
        steps: [
          { op: 'quote', items: [{ type: 'sword' }] },
          { op: 'quote', items: [{ type: 'sword' }] },
        ],
      }),
    );
    // first: 100 * 1.10 + 5 = 115; second: 100 * 0.85 + 5 = 90
    expect(out.results[0]).toMatchObject({ premium: 115 });
    expect(out.results[1]).toMatchObject({ premium: 90 });
  });

  it('rounds to whole G in the office favor and adds the 5 G fee', () => {
    const out = runScenario(
      scenario({
        years: 3,
        steps: [{ op: 'quote', items: [{ type: 'potion', cursed: true }] }],
      }),
    );
    // 40 * 1.5 * 0.8 * 0.85 = 40.8 -> 41, + 5 fee
    expect(quotePremium(out)).toBe(46);
  });
});

describe('claims', () => {
  function policyWith(item: {
    type: string;
    material?: string;
    enchantment?: number;
  }): Scenario {
    return scenario({
      steps: [
        { op: 'quote', items: [item] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: item.type, amount: 200 }] },
        },
      ],
    });
  }

  it('subtracts the 100 G deductible per damage event', () => {
    const out = runScenario(policyWith({ type: 'amulet' }));
    // 200 - 100 = 100; cap 1200 - 100 = 1100
    expect(out.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
  });

  it('pays nothing when the damage is below the deductible', () => {
    const out = runScenario(
      scenario({
        steps: [
          { op: 'quote', items: [{ type: 'amulet' }] },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'scratch', damages: [{ itemType: 'amulet', amount: 50 }] },
          },
        ],
      }),
    );
    expect(out.results[1]).toEqual({ payout: 0, remainingCap: 1200 });
  });

  it('reimburses enchantment level >= 8 items at 50 %', () => {
    const out = runScenario(policyWith({ type: 'staff', enchantment: 8 }));
    // 200 * 0.5 - 100 = 0 payout... 100 - 100 = 0; use bigger damage instead
    expect(out.results[1]).toEqual({ payout: 0, remainingCap: 1600 });
  });

  it('reimburses enchantment level >= 8 at 50 % above the deductible', () => {
    const out = runScenario(
      scenario({
        steps: [
          { op: 'quote', items: [{ type: 'staff', enchantment: 9 }] },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'spell mishap', damages: [{ itemType: 'staff', amount: 400 }] },
          },
        ],
      }),
    );
    // 400 * 0.5 = 200 - 100 = 100; cap 1600 - 100 = 1500
    expect(out.results[1]).toEqual({ payout: 100, remainingCap: 1500 });
  });

  it('fully reimburses damage to dragon-material items even at high enchantment', () => {
    const out = runScenario(
      policyWith({ type: 'sword', material: 'dragon bone', enchantment: 9 }),
    );
    // 200 - 100 = 100; cap 2000 - 100 = 1900
    expect(out.results[1]).toEqual({ payout: 100, remainingCap: 1900 });
  });

  it('caps total payouts at twice the insurance sum', () => {
    const out = runScenario(
      scenario({
        steps: [
          { op: 'quote', items: [{ type: 'sword' }] },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'dragon attack', damages: [{ itemType: 'sword', amount: 2000 }] },
          },
          {
            op: 'claim',
            policy: 0,
            incident: { cause: 'fire', damages: [{ itemType: 'sword', amount: 500 }] },
          },
        ],
      }),
    );
    // first: 2000 - 100 = 1900 (cap 2000) -> remaining 100
    expect(out.results[1]).toEqual({ payout: 1900, remainingCap: 100 });
    // second: 500 - 100 = 400, capped at 100 -> remaining 0
    expect(out.results[2]).toEqual({ payout: 100, remainingCap: 0 });
  });

  it('applies one deductible per damage event with multiple damaged items', () => {
    const out = runScenario(
      scenario({
        steps: [
          { op: 'quote', items: [{ type: 'sword' }, { type: 'amulet' }] },
          {
            op: 'claim',
            policy: 0,
            incident: {
              cause: 'explosion',
              damages: [
                { itemType: 'sword', amount: 150 },
                { itemType: 'amulet', amount: 120 },
              ],
            },
          },
        ],
      }),
    );
    // 150 + 120 - 100 = 170; cap 3200 - 170 = 3030
    expect(out.results[1]).toEqual({ payout: 170, remainingCap: 3030 });
  });
});

describe('CLI', () => {
  const cli = resolve(process.cwd(), 'claim-office');

  it('reads a scenario from stdin and writes results to stdout', () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] },
        },
        {
          op: 'claim',
          policy: 0,
          incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] },
        },
      ],
    });
    const stdout = execFileSync(cli, { input }).toString('utf-8');
    const parsed = JSON.parse(stdout) as { results: Array<Record<string, number>> };
    // premium: 60 * 0.8 * 0.85 = 40.8 -> 41 + 5 = 46
    expect(parsed.results[0]).toEqual({ premium: 46 });
    // claim 1: 200 - 100 = 100; cap 1200 - 100 = 1100
    expect(parsed.results[1]).toEqual({ payout: 100, remainingCap: 1100 });
    // claim 2: 250 - 100 = 150; cap 1100 - 150 = 950
    expect(parsed.results[2]).toEqual({ payout: 150, remainingCap: 950 });
  });
});
