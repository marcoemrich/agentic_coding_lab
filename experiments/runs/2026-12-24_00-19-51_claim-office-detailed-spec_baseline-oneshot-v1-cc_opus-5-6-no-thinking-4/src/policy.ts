import { specOf } from './catalogue.js';
import type { ClaimResult, Damage, Item } from './types.js';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF_REIMBURSED_FROM_LEVEL = 8;
const HALF = 0.5;

/**
 * Dragon material needs no branch of its own: it is fully reimbursed like any
 * other item, and the 50 % clause takes precedence over it.
 */
function reimbursement(item: Item, amount: number): number {
  const rate = (item.enchantment ?? 0) >= HALF_REIMBURSED_FROM_LEVEL ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + specOf(type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: readonly Damage[]): ClaimResult {
    const damagedItems = this.matchItems(damages);
    const total = damages.reduce(
      (sum, { amount }, index) => sum + reimbursement(damagedItems[index], amount),
      0,
    );
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** The n-th damage of a type concerns the n-th insured item of that type, in quote order. */
  private matchItems(damages: readonly Damage[]): Item[] {
    const available = [...this.items];
    return damages.map(({ itemType, amount }) => {
      specOf(itemType);
      if (amount < 0) throw new Error(`negative damage amount: ${amount}`);
      const index = available.findIndex(({ type }) => type === itemType);
      if (index < 0) {
        throw new Error(`more damages of type "${itemType}" than items covered by the policy`);
      }
      return available.splice(index, 1)[0];
    });
  }
}
