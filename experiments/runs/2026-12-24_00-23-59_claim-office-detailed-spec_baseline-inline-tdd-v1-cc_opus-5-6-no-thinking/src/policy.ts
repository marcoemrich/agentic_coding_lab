import { lookUpItemType, type Item } from './catalog.js';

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
const HALF_REIMBURSEMENT_LEVEL = 8;
const HALF = 0.5;

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + lookUpItemType(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: readonly Damage[]): ClaimResult {
    const total = this.matchDamagesToItems(damages).reduce(
      (sum, { item, amount }) => sum + reimbursement(item, amount),
      0,
    );
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** A damage names only an item type, so the nth damage of a type hits the nth insured item of that type. */
  private matchDamagesToItems(damages: readonly Damage[]): { item: Item; amount: number }[] {
    const undamaged = [...this.items];
    return damages.map(({ itemType, amount }) => {
      if (amount < 0) {
        throw new Error(`Negative damage amount: ${amount}`);
      }
      const index = undamaged.findIndex((item) => item.type === itemType);
      if (index < 0) {
        throw new Error(`Damage exceeds the policy's coverage for item type: ${itemType}`);
      }
      const [item] = undamaged.splice(index, 1);
      return { item, amount };
    });
  }
}

// Dragon material needs no case of its own: it is reimbursed in full like any
// other item, and the 50 % clause takes precedence over it.
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  const reimbursed = enchantment >= HALF_REIMBURSEMENT_LEVEL ? amount * HALF : amount;
  return Math.max(0, reimbursed - DEDUCTIBLE);
}
