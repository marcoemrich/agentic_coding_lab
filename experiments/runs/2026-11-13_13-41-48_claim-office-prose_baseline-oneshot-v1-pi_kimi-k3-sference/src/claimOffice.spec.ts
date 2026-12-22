import { describe, expect, it } from 'vitest';
import {
  createPolicy,
  insuranceSumOf,
  processClaim,
  quotePremium,
  Item,
} from './claimOffice';

const newCustomer = { yearsWithMHPCO: 0 };
const loyalCustomer = { yearsWithMHPCO: 5 };

describe('quote: base premiums', () => {
  it('sword: 100 base, +10% first insurance, +5 fee', () => {
    expect(quotePremium([{ type: 'sword' }], newCustomer, 0)).toBe(115);
  });

  it('amulet at base price for a loyal repeat customer', () => {
    // 60 * (1 - 0.15 - 0.20) = 39, +5 = 44
    expect(quotePremium([{ type: 'amulet' }], loyalCustomer, 1)).toBe(44);
  });

  it('staff and potion follow the price list', () => {
    // (80 + 40) * 1.1 = 132, +5 = 137
    expect(quotePremium([{ type: 'staff' }, { type: 'potion' }], newCustomer, 0)).toBe(137);
  });

  it('single component costs 25 base', () => {
    // 25 * 1.1 = 27.5 -> ceil 28, +5 = 33
    expect(quotePremium([{ type: 'rune' }], newCustomer, 0)).toBe(33);
  });
});

describe('quote: component building blocks', () => {
  it('three alike components are offered at 60 base', () => {
    // 60 * 1.1 = 66, +5 = 71
    const items: Item[] = [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }];
    expect(quotePremium(items, newCustomer, 0)).toBe(71);
  });

  it('four alike components: one block plus one single', () => {
    // (60 + 25) * 1.1 = 93.5 -> 94, +5 = 99
    const items: Item[] = Array.from({ length: 4 }, () => ({ type: 'moonstone' }));
    expect(quotePremium(items, newCustomer, 0)).toBe(99);
  });

  it('mixed components are not alike and get no block discount', () => {
    // (25 + 25) * 1.1 = 55, +5 = 60
    const items: Item[] = [{ type: 'rune' }, { type: 'moonstone' }];
    expect(quotePremium(items, newCustomer, 0)).toBe(60);
  });

  it('blocks form per component type', () => {
    // 3 runes (60) + 3 moonstones (60) = 120 * 1.1 = 132, +5 = 137
    const items: Item[] = [
      { type: 'rune' }, { type: 'rune' }, { type: 'rune' },
      { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' },
    ];
    expect(quotePremium(items, newCustomer, 0)).toBe(137);
  });
});

describe('quote: risk surcharges', () => {
  it('cursed items add 50%', () => {
    // 100 * 1.5 * 1.1 = 165, +5 = 170
    expect(quotePremium([{ type: 'sword', cursed: true }], newCustomer, 0)).toBe(170);
  });

  it('enchantment >= 5 adds 30%', () => {
    // 100 * 1.3 * 1.1 = 143, +5 = 148
    expect(quotePremium([{ type: 'sword', enchantment: 5 }], newCustomer, 0)).toBe(148);
  });

  it('enchantment below 5 adds nothing', () => {
    expect(quotePremium([{ type: 'sword', enchantment: 4 }], newCustomer, 0)).toBe(115);
  });

  it('cursed and highly enchanted stack per item', () => {
    // 100 * 1.8 * 1.1 = 198, +5 = 203
    const item: Item = { type: 'sword', cursed: true, enchantment: 7 };
    expect(quotePremium([item], newCustomer, 0)).toBe(203);
  });

  it('surcharges apply only to the affected items', () => {
    // (100 * 1.5 + 60) * 1.1 = 231, +5 = 236
    const items: Item[] = [{ type: 'sword', cursed: true }, { type: 'amulet' }];
    expect(quotePremium(items, newCustomer, 0)).toBe(236);
  });
});

describe('quote: customer modifiers', () => {
  it('loyalty discount of 20% for >= 2 years', () => {
    // 100 * (1 + 0.1 - 0.2) = 90, +5 = 95
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 2 }, 0)).toBe(95);
  });

  it('no loyalty discount below 2 years', () => {
    expect(quotePremium([{ type: 'sword' }], { yearsWithMHPCO: 1 }, 0)).toBe(115);
  });

  it('repeat contract gets 15% discount instead of first-insurance surcharge', () => {
    // 100 * (1 - 0.15) = 85, +5 = 90
    expect(quotePremium([{ type: 'sword' }], newCustomer, 1)).toBe(90);
  });

  it('loyalty and repeat discounts combine', () => {
    // 100 * (1 - 0.15 - 0.2) = 65, +5 = 70
    expect(quotePremium([{ type: 'sword' }], loyalCustomer, 2)).toBe(70);
  });
});

describe('quote: rounding in the MHPCO favor', () => {
  it('fractional premiums are rounded up', () => {
    // rune: 25 * 1.1 = 27.5 -> 28, +5 = 33
    expect(quotePremium([{ type: 'rune' }], newCustomer, 0)).toBe(33);
  });
});

describe('claim: deductible and cap', () => {
  it('deductible of 100 applies per damage event', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const result = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 500 }],
    });
    expect(result.payout).toBe(400);
    expect(result.remainingCap).toBe(1600);
  });

  it('damage below the deductible pays nothing', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const result = processClaim(policy, {
      cause: 'scratch',
      damages: [{ itemType: 'sword', amount: 80 }],
    });
    expect(result.payout).toBe(0);
    expect(result.remainingCap).toBe(2000);
  });

  it('deductible applies per event, not per damage line', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'amulet' }]);
    const result = processClaim(policy, {
      cause: 'flood',
      damages: [
        { itemType: 'sword', amount: 60 },
        { itemType: 'amulet', amount: 90 },
      ],
    });
    expect(result.payout).toBe(50);
    expect(result.remainingCap).toBe(3150);
  });

  it('payout is capped at twice the insurance sum across claims', () => {
    const policy = createPolicy([{ type: 'potion' }]); // cap = 800
    const first = processClaim(policy, {
      cause: 'explosion',
      damages: [{ itemType: 'potion', amount: 600 }],
    });
    expect(first.payout).toBe(500);
    expect(first.remainingCap).toBe(300);

    const second = processClaim(policy, {
      cause: 'explosion',
      damages: [{ itemType: 'potion', amount: 600 }],
    });
    expect(second.payout).toBe(300);
    expect(second.remainingCap).toBe(0);

    const third = processClaim(policy, {
      cause: 'explosion',
      damages: [{ itemType: 'potion', amount: 600 }],
    });
    expect(third.payout).toBe(0);
    expect(third.remainingCap).toBe(0);
  });
});

describe('claim: special reimbursement rules', () => {
  it('enchantment >= 8 reimburses only 50% of the damage', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 8 }]);
    const result = processClaim(policy, {
      cause: 'backfire',
      damages: [{ itemType: 'sword', amount: 500 }],
    });
    // 250 - 100 deductible = 150
    expect(result.payout).toBe(150);
    expect(result.remainingCap).toBe(1850);
  });

  it('enchantment below 8 reimburses fully', () => {
    const policy = createPolicy([{ type: 'sword', enchantment: 7 }]);
    const result = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'sword', amount: 500 }],
    });
    expect(result.payout).toBe(400);
  });

  it('dragon material is fully reimbursed', () => {
    const policy = createPolicy([{ type: 'staff', material: 'dragonbone' }]);
    const result = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'staff', amount: 500 }],
    });
    expect(result.payout).toBe(400);
    expect(result.remainingCap).toBe(1200);
  });

  it('dragon material wins over the high-enchantment halving', () => {
    const policy = createPolicy([
      { type: 'staff', material: 'dragon scale', enchantment: 9 },
    ]);
    const result = processClaim(policy, {
      cause: 'fire',
      damages: [{ itemType: 'staff', amount: 500 }],
    });
    expect(result.payout).toBe(400);
  });

  it('mixed damages are rated per item', () => {
    const policy = createPolicy([
      { type: 'sword', enchantment: 9 },
      { type: 'amulet' },
    ]);
    const result = processClaim(policy, {
      cause: 'battle',
      damages: [
        { itemType: 'sword', amount: 400 }, // 200
        { itemType: 'amulet', amount: 300 }, // 300
      ],
    });
    // 500 - 100 = 400
    expect(result.payout).toBe(400);
    expect(result.remainingCap).toBe(2800);
  });
});

describe('insurance sum', () => {
  it('sums the price-list values', () => {
    const sum = insuranceSumOf([
      { type: 'sword' },
      { type: 'amulet' },
      { type: 'rune' },
      { type: 'moonstone' },
    ]);
    expect(sum).toBe(2100);
  });
});
