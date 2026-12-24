import { CATALOG, isItemType, type Item, type ItemType } from "./catalog.js";
import { InvalidInputError } from "./errors.js";

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF = 0.5;
const HALF_REIMBURSED_FROM_LEVEL = 8;

export interface Damage {
  readonly itemType: string;
  readonly amount: number;
}

export interface ClaimResult {
  readonly payout: number;
  readonly remainingCap: number;
}

// Dragon material is fully reimbursed, but so is everything else below the
// enchantment threshold, and above it the 50 % clause takes precedence.
function reimbursementRate({ enchantment = 0 }: Item): number {
  return enchantment >= HALF_REIMBURSED_FROM_LEVEL ? HALF : 1;
}

/** A damage below the deductible reimburses nothing; it never reduces other reimbursements. */
function reimburse(item: Item, amount: number): number {
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + CATALOG[type].insuranceValue, 0);
    this.remainingCap = insuranceSum * CAP_FACTOR;
  }

  claim(damages: readonly Damage[]): ClaimResult {
    const total = this.assignItems(damages).reduce(
      (sum, { item, amount }) => sum + reimburse(item, amount),
      0,
    );
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * A damage names only an item type. If the policy covers several items of that
   * type, the n-th damage of the type concerns the n-th such item in the quote.
   */
  private assignItems(damages: readonly Damage[]): { item: Item; amount: number }[] {
    const used = new Map<ItemType, number>();
    return damages.map(({ itemType, amount }) => {
      if (!isItemType(itemType)) {
        throw new InvalidInputError(`unknown item type in damage: "${itemType}"`);
      }
      if (amount < 0) {
        throw new InvalidInputError(`negative damage amount: ${amount}`);
      }
      const index = used.get(itemType) ?? 0;
      used.set(itemType, index + 1);
      const item = this.items.filter(({ type }) => type === itemType)[index];
      if (item === undefined) {
        throw new InvalidInputError(`more damages of type "${itemType}" than items covered by the policy`);
      }
      return { item, amount };
    });
  }
}
