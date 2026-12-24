import { lookUpItemType } from "./catalog";
import { InvalidInputError, type Damage, type Item } from "./scenario";

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_MIN_LEVEL = 8;
const HALF = 0.5;

function reimbursementRate({ enchantment }: Item): number {
  // The dragon material clause (full reimbursement) yields to the 50 % clause
  // and otherwise equals the default, so material never changes the rate.
  const isHalved = enchantment !== undefined && enchantment >= HALF_REIMBURSEMENT_MIN_LEVEL;
  return isHalved ? HALF : 1;
}

function reimburse(item: Item, amount: number): number {
  // A damage below the deductible pays nothing; it never reduces other reimbursements.
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

export class Policy {
  private remaining: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce(
      (sum, item) => sum + lookUpItemType(item.type).insuranceValue,
      0,
    );
    this.remaining = CAP_FACTOR * insuranceSum;
  }

  get remainingCap(): number {
    return this.remaining;
  }

  claim(damages: Damage[]): number {
    const undamaged = [...this.items];
    let total = 0;
    for (const { itemType, amount } of damages) {
      if (amount < 0) throw new InvalidInputError(`negative damage amount ${amount}`);
      total += reimburse(takeItem(undamaged, itemType), amount);
    }
    const payout = Math.min(Math.floor(total), this.remaining);
    this.remaining -= payout;
    return payout;
  }
}

/**
 * Damages name only an item type, so entries are matched to the insured items
 * of that type in the order in which the quote lists them.
 */
function takeItem(undamaged: Item[], itemType: string): Item {
  lookUpItemType(itemType);
  const index = undamaged.findIndex(({ type }) => type === itemType);
  if (index < 0) {
    throw new InvalidInputError(`more damages of type "${itemType}" than the policy covers`);
  }
  return undamaged.splice(index, 1)[0];
}
