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

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const REDUCED_RATE_ENCHANTMENT = 8;
const REDUCED_RATE = 0.5;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

/**
 * Dragon material is reimbursed in full, which is also the normal rate.
 * High enchantment takes precedence over it (in the MHPCO's favor).
 */
function reimbursement(item: Item, amount: number): number {
  const reduced = (item.enchantment ?? 0) >= REDUCED_RATE_ENCHANTMENT;
  return reduced ? amount * REDUCED_RATE : amount;
}

/** Pairs the n-th damage of a type with the n-th insured item of that type. */
function reimbursableTotal(items: Item[], damages: Damage[]): number {
  const unclaimed = [...items];
  return damages.reduce((total, { itemType, amount }) => {
    const index = unclaimed.findIndex((item) => item.type === itemType);
    if (index < 0) {
      throw new Error(`Damaged item is not insured: ${itemType}`);
    }
    if (!Number.isInteger(amount) || amount < 0) {
      throw new Error(`Invalid damage amount: ${amount}`);
    }
    const [item] = unclaimed.splice(index, 1);
    return total + reimbursement(item, amount);
  }, 0);
}

/** Settles one damage event and reduces the policy's remaining cap. */
export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const owed = Math.floor(reimbursableTotal(policy.items, damages) - DEDUCTIBLE);
  const payout = Math.min(Math.max(owed, 0), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
