import { catalogEntry, type ItemType } from './catalog';
import { InvalidInputError, type ClaimResult, type Damage, type Item } from './types';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

/**
 * Dragon material needs no case of its own: it is fully reimbursed like any
 * other item, and the enchantment clause takes precedence over it.
 */
function reimbursementRate({ enchantment }: Item): number {
  return enchantment !== undefined && enchantment >= REDUCED_REIMBURSEMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_RATE
    : 1;
}

/** A damage below the deductible yields nothing; it never reduces other reimbursements. */
function reimbursement(item: Item, amount: number): number {
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + catalogEntry(type).insuranceValue, 0);
    this.remainingCap = insuranceSum * CAP_FACTOR;
  }

  claim(damages: Damage[]): ClaimResult {
    const damagedItems = this.matchItems(damages);
    const total = damages.reduce(
      (sum, { amount }, i) => sum + reimbursement(damagedItems[i], amount),
      0,
    );
    const payout = Math.floor(Math.min(total, this.remainingCap));
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * A damage names only an item type. Within a claim, the n-th damage of a type
   * is attributed to the n-th insured item of that type, in quote order.
   */
  private matchItems(damages: Damage[]): Item[] {
    const used = new Map<ItemType, number>();
    return damages.map(({ itemType }) => {
      const index = used.get(itemType) ?? 0;
      used.set(itemType, index + 1);
      const candidates = this.items.filter(({ type }) => type === itemType);
      if (index >= candidates.length) {
        throw new InvalidInputError(
          `claim lists more damages of type "${itemType}" than the policy covers (${candidates.length})`,
        );
      }
      return candidates[index];
    });
  }
}
