import { Item, priceOf } from "./catalog";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const FULL_RATE = 100;
const HIGH_ENCHANTMENT_RATE = 50;
const HIGH_ENCHANTMENT_LEVEL = 8;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

/**
 * Dragon material is fully reimbursed, as is any ordinary item. High enchantment
 * halves the reimbursement, even for dragon material (MHPCO's favor).
 */
function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_RATE : FULL_RATE;
}

/**
 * The n-th damage of a type hits the n-th insured item of that type, lowest rate
 * first. Further damages hit the last one. Uninsured types are not reimbursed.
 */
function damageRates(items: Item[], damages: Damage[]): number[] {
  const seen = new Map<string, number>();
  return damages.map(({ itemType }) => {
    const rates = items
      .filter((item) => item.type === itemType)
      .map(reimbursementRate)
      .sort((a, b) => a - b);
    const nth = seen.get(itemType) ?? 0;
    seen.set(itemType, nth + 1);
    return rates[Math.min(nth, rates.length - 1)] ?? 0;
  });
}

/** One incident is one damage event: the deductible applies once. */
export function processClaim(policy: Policy, damages: Damage[]): ClaimResult {
  if (damages.some((damage) => damage.amount < 0)) {
    throw new Error("Damage amounts must not be negative");
  }
  const rates = damageRates(policy.items, damages);
  const scaled = damages.reduce((sum, damage, i) => sum + damage.amount * rates[i], 0);
  const afterDeductible = Math.max(0, Math.floor(scaled / FULL_RATE - DEDUCTIBLE));
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
