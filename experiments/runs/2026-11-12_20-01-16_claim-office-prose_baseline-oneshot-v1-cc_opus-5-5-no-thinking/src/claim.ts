import { Incident, Item } from './types.js';
import { insuranceSum } from './quote.js';
import { priceOf } from './priceList.js';

export const DEDUCTIBLE = 100;
const FLOAT_TOLERANCE = 1e-9;
export const CAP_MULTIPLIER = 2;
export const VERY_HIGH_ENCHANTMENT_THRESHOLD = 8;
export const VERY_HIGH_ENCHANTMENT_RATE = 0.5;

export class Policy {
  readonly cap: number;
  private paidOut = 0;

  constructor(readonly items: Item[]) {
    this.cap = CAP_MULTIPLIER * insuranceSum(items);
  }

  get remainingCap(): number {
    return this.cap - this.paidOut;
  }

  claim(incident: Incident): { payout: number; remainingCap: number } {
    const reimbursable = incident.damages.reduce(
      (sum, damage) => sum + this.reimbursement(damage.itemType, damage.amount),
      0,
    );
    const afterDeductible = Math.max(0, reimbursable - DEDUCTIBLE);
    const payout = Math.min(Math.floor(afterDeductible + FLOAT_TOLERANCE), this.remainingCap);
    this.paidOut += payout;
    return { payout, remainingCap: this.remainingCap };
  }

  private reimbursement(itemType: string, amount: number): number {
    const item = this.items.find((i) => i.type === itemType);
    if (!item || amount <= 0) return 0;
    const covered = Math.min(amount, priceOf(item.type).insuredValue);
    if (isDragon(item)) return covered;
    if ((item.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_THRESHOLD) {
      return covered * VERY_HIGH_ENCHANTMENT_RATE;
    }
    return covered;
  }
}

function isDragon(item: Item): boolean {
  return (item.material ?? '').toLowerCase().includes('dragon');
}
