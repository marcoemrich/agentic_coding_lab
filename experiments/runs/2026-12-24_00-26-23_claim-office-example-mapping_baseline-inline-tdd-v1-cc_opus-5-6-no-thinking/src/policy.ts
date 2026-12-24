import { lookUp, type Item } from './catalog';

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
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

// Dragon material is fully reimbursed, which is also the standard rate, and the
// high-enchantment rule wins when both apply: material therefore never matters here.
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  const rate = enchantment >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + lookUp(type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const undamaged = [...this.items];
    let total = 0;
    for (const { itemType, amount } of damages) {
      if (!Number.isInteger(amount) || amount < 0) throw new Error(`Invalid damage amount: ${amount}`);
      total += reimbursement(takeItem(undamaged, itemType), amount);
    }
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }
}

/** Removes the first item of the type, so each damage entry hits a distinct insured item. */
function takeItem(items: Item[], type: string): Item {
  const index = items.findIndex((item) => item.type === type);
  if (index < 0) throw new Error(`Damaged item is not covered by the policy: ${type}`);
  return items.splice(index, 1)[0];
}
