import { priceListEntry, type Item } from "./price-list.js";

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
const FULL_REIMBURSEMENT_RATE = 1;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

// Dragon material is fully reimbursed like any other item; high enchantment takes precedence over it.
function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_RATE
    : FULL_REIMBURSEMENT_RATE;
}

function damagePayout(amount: number, item: Item): number {
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

function matchDamagedItems(insuredItems: Item[], damages: Damage[]): Item[] {
  const undamagedItems = [...insuredItems];
  return damages.map((damage) => {
    const index = undamagedItems.findIndex((item) => item.type === damage.itemType);
    if (index === -1) {
      throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
    }
    const [damagedItem] = undamagedItems.splice(index, 1);
    return damagedItem;
  });
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative !== undefined) {
    throw new Error(`Damage amount must not be negative: ${negative.amount}`);
  }
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly insuredItems: Item[]) {
    const insuranceSum = insuredItems.reduce(
      (sum, item) => sum + priceListEntry(item).insuranceValue,
      0,
    );
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  settleClaim(damages: Damage[]): ClaimResult {
    rejectNegativeAmounts(damages);
    const damagedItems = matchDamagedItems(this.insuredItems, damages);
    const damagePayouts = damages.reduce(
      (sum, damage, index) => sum + damagePayout(damage.amount, damagedItems[index]),
      0,
    );
    const payout = Math.min(Math.floor(damagePayouts), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }
}
