import { tariffOf, type Item } from "./items.js";
import { reimbursementFor } from "./reimbursement.js";

const CAP_FACTOR = 2;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Settlement {
  payout: number;
  remainingCap: number;
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + tariffOf(item).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  settle(damages: Damage[]): Settlement {
    const damagedItems = this.damagedItems(damages);
    const reimbursement = damages.reduce(
      (sum, damage, index) => sum + reimbursementFor(damagedItems[index], damage.amount),
      0,
    );
    const payout = Math.min(Math.floor(reimbursement), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** Assigns the nth damage of a type to the nth insured item of that type. */
  private damagedItems(damages: Damage[]): Item[] {
    const undamaged = [...this.items];
    return damages.map(({ itemType }) => {
      const index = undamaged.findIndex((item) => item.type === itemType);
      if (index < 0) throw new Error(`damage not covered by the policy: ${itemType}`);
      return undamaged.splice(index, 1)[0];
    });
  }
}
