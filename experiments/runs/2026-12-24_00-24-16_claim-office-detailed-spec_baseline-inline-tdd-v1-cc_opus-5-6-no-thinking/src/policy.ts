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
const HALVING_ENCHANTMENT = 8;
const HALF = 0.5;

// Dragon material needs no case of its own: it is reimbursed in full like any
// other item, and the 50 % clause takes precedence over it.
function reimburse(item: Item, amount: number): number {
  const rate = (item.enchantment ?? 0) >= HALVING_ENCHANTMENT ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, item) => sum + lookUpItemType(item.type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const undamaged = [...this.items];
    let total = 0;
    for (const { itemType, amount } of damages) {
      if (amount < 0) {
        throw new Error(`Negative damage amount: ${amount}`);
      }
      total += reimburse(takeItem(undamaged, itemType), amount);
    }
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }
}

/** Removes the first item of the type, so each damage concerns a different insured item. */
function takeItem(items: Item[], type: string): Item {
  lookUpItemType(type);
  const index = items.findIndex((item) => item.type === type);
  if (index < 0) {
    throw new Error(`Policy does not cover this many damaged items of type: ${type}`);
  }
  return items.splice(index, 1)[0];
}
