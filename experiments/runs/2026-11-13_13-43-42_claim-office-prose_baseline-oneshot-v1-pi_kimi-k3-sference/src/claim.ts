import { Damage, Incident, Item } from './types.js';
import { roundDown } from './rounding.js';

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

export class Policy {
  readonly items: Item[];
  readonly insuranceSum: number;
  paidOut = 0;

  constructor(items: Item[], insuranceSum: number) {
    this.items = items;
    this.insuranceSum = insuranceSum;
  }

  get cap(): number {
    return this.insuranceSum * CAP_MULTIPLIER;
  }

  get remainingCap(): number {
    return Math.max(0, this.cap - this.paidOut);
  }

  private reimbursementFactor(itemType: string): number {
    const item = this.items.find((i) => i.type === itemType);
    if (item === undefined) {
      return 1;
    }
    if (item.material === 'dragon') {
      return 1;
    }
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD) {
      return HIGH_ENCHANTMENT_REIMBURSEMENT;
    }
    return 1;
  }

  private reimbursedDamage(damage: Damage): number {
    return roundDown(damage.amount * this.reimbursementFactor(damage.itemType));
  }

  processClaim(incident: Incident): { payout: number; remainingCap: number } {
    const total = incident.damages.reduce((sum, d) => sum + this.reimbursedDamage(d), 0);
    const afterDeductible = Math.max(0, total - DEDUCTIBLE);
    const payout = Math.min(afterDeductible, this.remainingCap);
    this.paidOut += payout;
    return { payout, remainingCap: this.remainingCap };
  }
}
