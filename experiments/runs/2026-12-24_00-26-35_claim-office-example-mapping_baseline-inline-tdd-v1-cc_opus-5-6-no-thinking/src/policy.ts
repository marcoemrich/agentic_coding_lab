import type { Item } from './premium';
import { priceOf } from './priceList';

export interface Damage {
  readonly itemType: string;
  readonly amount: number;
}

export interface ClaimResult {
  readonly payout: number;
  readonly remainingCap: number;
}

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_ENCHANTMENT = 8;
const HALF = 0.5;

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: readonly Damage[]): ClaimResult {
    const payout = Math.min(Math.floor(this.assess(damages)), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** Each damage uses up one insured item of its type, in policy order. */
  private assess(damages: readonly Damage[]): number {
    const undamaged = [...this.items];
    return damages.reduce((sum, { itemType, amount }) => {
      const index = undamaged.findIndex((item) => item.type === itemType);
      if (index < 0) throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
      const [item] = undamaged.splice(index, 1);
      return sum + reimbursement(item, amount);
    }, 0);
  }
}

/**
 * Dragon material is fully reimbursed, which is also the standard rate, and the
 * high-enchantment rule takes precedence over it, so it needs no case of its own.
 */
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  if (amount < 0) throw new Error(`Damage amount must not be negative: ${amount}`);
  const rate = enchantment >= HALF_REIMBURSEMENT_ENCHANTMENT ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}
