import type { Item } from './premium.js';
import { priceOf } from './price-list.js';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALVING_ENCHANTMENT = 8;
const HALF = 0.5;

export interface Damage {
  readonly itemType: string;
  readonly amount: number;
}

export interface Settlement {
  readonly payout: number;
  readonly remainingCap: number;
}

export class Policy {
  private cap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + priceOf(type).insuranceValue, 0);
    this.cap = CAP_FACTOR * insuranceSum;
  }

  get remainingCap(): number {
    return this.cap;
  }

  claim(damages: readonly Damage[]): Settlement {
    const undamaged = [...this.items];
    const desired = damages.reduce(
      (sum, damage) => sum + reimbursement(takeItem(undamaged, damage.itemType), damage.amount),
      0,
    );
    const payout = Math.min(Math.floor(desired), this.cap);
    this.cap -= payout;
    return { payout, remainingCap: this.cap };
  }
}

/** Removes the first item of the given type, so each insured item is damaged at most once per claim. */
function takeItem(items: Item[], type: string): Item {
  const index = items.findIndex((item) => item.type === type);
  if (index === -1) {
    throw new Error(`Damaged item is not covered by the policy: ${type}`);
  }
  return items.splice(index, 1)[0];
}

// Dragon material is reimbursed in full, which is also the standard rate, and
// loses to the high-enchantment clause; it therefore needs no rule of its own.
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error(`Damage amount must be a non-negative integer: ${amount}`);
  }
  const rate = enchantment >= HALVING_ENCHANTMENT ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}
