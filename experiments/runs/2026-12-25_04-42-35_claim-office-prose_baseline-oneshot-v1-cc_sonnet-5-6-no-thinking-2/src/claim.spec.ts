import { describe, expect, it } from 'vitest';
import { createPolicy, settleClaim } from './claim.js';

const claim = (item: object, amount: number) =>
  settleClaim(createPolicy([{ type: 'sword', ...item }]), [{ itemType: 'sword', amount }]);

describe('settleClaim', () => {
  it('deducts 100 G and reports the remaining cap', () => {
    expect(claim({}, 500)).toEqual({ payout: 400, remainingCap: 1600 });
  });

  it('never pays a negative amount', () => {
    expect(claim({}, 50)).toEqual({ payout: 0, remainingCap: 2000 });
  });

  it('halves highly enchanted items, rounding down', () => {
    expect(claim({ enchantment: 8 }, 501).payout).toBe(150);
    expect(claim({ enchantment: 7 }, 501).payout).toBe(401);
  });

  it('reimburses dragon material fully unless highly enchanted', () => {
    expect(claim({ material: 'dragon' }, 500).payout).toBe(400);
    expect(claim({ material: 'dragon', enchantment: 9 }, 500).payout).toBe(150);
  });

  it('caps the total payout at twice the insurance sum', () => {
    const policy = createPolicy([{ type: 'amulet' }]);
    const damages = [{ itemType: 'amulet', amount: 1000 }];
    expect(settleClaim(policy, damages)).toEqual({ payout: 900, remainingCap: 300 });
    expect(settleClaim(policy, damages)).toEqual({ payout: 300, remainingCap: 0 });
    expect(settleClaim(policy, damages)).toEqual({ payout: 0, remainingCap: 0 });
  });

  it('applies one deductible per event across several items', () => {
    const policy = createPolicy([{ type: 'sword' }, { type: 'sword', enchantment: 8 }]);
    const damage = { itemType: 'sword', amount: 200 };
    expect(settleClaim(policy, [damage, damage]).payout).toBe(200);
  });

  it('rejects uninsured items and negative amounts', () => {
    const policy = createPolicy([{ type: 'sword' }]);
    const damage = { itemType: 'sword', amount: 200 };
    expect(() => settleClaim(policy, [damage, damage])).toThrow('sword');
    expect(() => settleClaim(policy, [{ itemType: 'sword', amount: -1 }])).toThrow('negative');
  });
});
