import { catalogEntry, type Item } from './catalog';

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const REDUCED_RATE = 0.5;
const REDUCED_RATE_MIN_LEVEL = 8;

function reimbursementRate({ enchantment = 0 }: Item): number {
  // Dragon material is reimbursed in full, exactly like any other item, and the
  // 50 % clause takes precedence over it, so the material never changes the rate.
  return enchantment >= REDUCED_RATE_MIN_LEVEL ? REDUCED_RATE : 1;
}

function reimbursement(item: Item, amount: number): number {
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + catalogEntry(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const undamaged = [...this.items];
    let total = 0;
    for (const { itemType, amount } of damages) {
      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error(`Damage amount must be a non-negative number, got: ${amount}`);
      }
      total += reimbursement(takeItem(undamaged, itemType), amount);
    }
    const payout = Math.floor(Math.min(total, this.remainingCap));
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }
}

/** Each damage concerns its own item: the first one of the type not yet damaged in this claim. */
function takeItem(undamaged: Item[], itemType: string): Item {
  const index = undamaged.findIndex((item) => item.type === itemType);
  if (index < 0) {
    throw new Error(`Damage exceeds the items covered by the policy: ${itemType}`);
  }
  return undamaged.splice(index, 1)[0];
}
