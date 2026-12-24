import { lookUpItemType, type Item } from './catalog.js';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_FROM_LEVEL = 8;
const HALF = 0.5;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + lookUpItemType(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const damagedItems = this.assignItems(damages);
    const total = damages.reduce((sum, { amount }, i) => sum + reimbursement(damagedItems[i], amount), 0);
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * Damages name only an item type. Each entry concerns a different item, so
   * entries are matched to the items of that type in the order they were quoted.
   */
  private assignItems(damages: Damage[]): Item[] {
    const available = [...this.items];
    return damages.map(({ itemType, amount }) => {
      lookUpItemType(itemType);
      if (amount < 0) throw new Error(`negative damage amount: ${amount}`);
      const index = available.findIndex((item) => item.type === itemType);
      if (index < 0) throw new Error(`more damages of type ${itemType} than the policy covers`);
      return available.splice(index, 1)[0];
    });
  }
}

function reimbursement(item: Item, amount: number): number {
  // Dragon material grants full reimbursement, which is also the default, and
  // yields to the 50 % clause. Enchantment is therefore the only deciding factor.
  const isHalved = (item.enchantment ?? 0) >= HALF_REIMBURSEMENT_FROM_LEVEL;
  const reimbursed = isHalved ? amount * HALF : amount;
  // A damage below the deductible pays nothing; it never reduces other damages.
  return Math.max(0, reimbursed - DEDUCTIBLE);
}
