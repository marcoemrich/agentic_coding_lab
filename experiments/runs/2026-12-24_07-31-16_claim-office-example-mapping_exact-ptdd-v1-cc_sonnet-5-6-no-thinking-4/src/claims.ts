import { insuranceSum, type Item } from "./tariff.js";

export interface Damage {
  itemType: string;
  amount: number;
}

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HALVED_FROM_ENCHANTMENT = 8;
const HALF = 0.5;

function reimbursement(item: Item, amount: number): number {
  return (item.enchantment ?? 0) >= HALVED_FROM_ENCHANTMENT ? amount * HALF : amount;
}

function damagePayout(item: Item, amount: number): number {
  return Math.max(0, reimbursement(item, amount) - DEDUCTIBLE);
}

function assertNotNegative(amount: number): void {
  if (amount < 0) {
    throw new RangeError(`damage amount must not be negative: ${amount}`);
  }
}

// Each damage entry takes one insured item of its type, in policy order.
function matchDamagedItems(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const unclaimed = [...items];
  return damages.map(({ itemType, amount }) => {
    assertNotNegative(amount);
    const index = unclaimed.findIndex((candidate) => candidate.type === itemType);
    if (index < 0) {
      throw new RangeError(`damaged item is not covered by the policy: ${itemType}`);
    }
    const [item] = unclaimed.splice(index, 1);
    return { item, amount };
  });
}

// A policy covers the quoted items and remembers how much of its cap is left.
export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    this.remainingCap = CAP_FACTOR * insuranceSum(items);
  }

  claim(damages: Damage[]): { payout: number; remainingCap: number } {
    const total = matchDamagedItems(this.items, damages).reduce(
      (sum, { item, amount }) => sum + damagePayout(item, amount),
      0,
    );
    // Rounded in the MHPCO's favor; only the final payout is rounded.
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }
}
