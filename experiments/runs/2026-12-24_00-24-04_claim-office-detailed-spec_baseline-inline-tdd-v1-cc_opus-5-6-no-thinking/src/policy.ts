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
const HALF_RATE = 0.5;
const HALF_RATE_FROM_LEVEL = 8;

/**
 * Dragon material needs no case of its own: it is fully reimbursed like any
 * other item, and the 50 % clause takes precedence over it.
 */
function reimbursement(item: Item, amount: number): number {
  const rate = (item.enchantment ?? 0) >= HALF_RATE_FROM_LEVEL ? HALF_RATE : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + lookUp(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const total = this.assignItems(damages).reduce(
      (sum, item, index) => sum + reimbursement(item, damages[index].amount),
      0,
    );
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * Finds the damaged item for each damage. A damage names only an item type,
   * so the n-th damage of a type refers to the n-th covered item of that type.
   */
  private assignItems(damages: Damage[]): Item[] {
    const unassigned = [...this.items];
    return damages.map(({ itemType, amount }) => {
      if (amount < 0) {
        throw new Error(`negative damage amount: ${amount}`);
      }
      if (!this.items.some(({ type }) => type === itemType)) {
        throw new Error(`item type not covered by the policy: ${itemType}`);
      }
      const index = unassigned.findIndex(({ type }) => type === itemType);
      if (index < 0) {
        throw new Error(`more damages than covered items of type: ${itemType}`);
      }
      return unassigned.splice(index, 1)[0];
    });
  }
}
