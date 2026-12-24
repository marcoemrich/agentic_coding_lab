import { priceOf } from './priceList.js';
import type { Damage, Item } from './types.js';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_THRESHOLD = 8;
const REDUCED_REIMBURSEMENT_DIVISOR = 2;

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export class Policy {
  private cap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
    this.cap = insuranceSum * CAP_FACTOR;
  }

  get remainingCap(): number {
    return this.cap;
  }

  claim(damages: Damage[]): ClaimResult {
    const undamaged = [...this.items];
    const total = damages.reduce(
      (sum, damage) => sum + reimbursement(takeDamagedItem(undamaged, damage), damage),
      0,
    );
    const payout = Math.min(Math.floor(total), this.cap);
    this.cap -= payout;
    return { payout, remainingCap: this.cap };
  }
}

/** Each damage uses up one insured item, so a type cannot be claimed more often than covered. */
function takeDamagedItem(undamaged: Item[], { itemType }: Damage): Item {
  const index = undamaged.findIndex((item) => item.type === itemType);
  if (index < 0) throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
  return undamaged.splice(index, 1)[0];
}

/**
 * Dragon material is fully reimbursed, but so is every other item below the
 * enchantment threshold, and above it the 50 % rule wins. The material
 * therefore never changes the result.
 */
function reimbursement({ enchantment = 0 }: Item, { amount }: Damage): number {
  if (amount < 0) throw new Error(`Damage amount must not be negative: ${amount}`);
  const reimbursed =
    enchantment >= REDUCED_REIMBURSEMENT_THRESHOLD ? amount / REDUCED_REIMBURSEMENT_DIVISOR : amount;
  return Math.max(0, reimbursed - DEDUCTIBLE);
}
