import { priceOf } from './price-list';
import type { ClaimResult, Damage, Item } from './types';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + priceOf(type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const desired = Math.floor(this.assess(damages));
    const payout = Math.min(desired, this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** Each damage is matched to a distinct insured item of its type, in policy order. */
  private assess(damages: Damage[]): number {
    const unclaimed = [...this.items];
    let total = 0;
    for (const { itemType, amount } of damages) {
      if (!(amount >= 0)) throw new Error(`Invalid damage amount: ${amount}`);
      const index = unclaimed.findIndex(({ type }) => type === itemType);
      if (index < 0) throw new Error(`Damaged item not covered by policy: ${itemType}`);
      const [item] = unclaimed.splice(index, 1);
      total += reimbursement(item, amount);
    }
    return total;
  }
}

/**
 * Dragon material is "fully reimbursed", which is also the standard rate, and the
 * high-enchantment clause takes precedence over it, so it needs no case of its own.
 */
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  const rate = enchantment >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}
