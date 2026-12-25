import { Item, lookup } from './catalog';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_RATE = 0.5;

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

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + lookup(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

/** Dragon material takes precedence over the high-enchantment reduction. */
function reimbursementRate(item: Item): number {
  if (item.material === 'dragon') return 1;
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_RATE : 1;
}

/** Each damage entry uses up one insured item of its type; uninsured damage is not covered. */
function coveredAmount(items: Item[], damages: Damage[]): number {
  const unclaimed = [...items];
  let total = 0;
  for (const { itemType, amount } of damages) {
    if (!Number.isInteger(amount) || amount < 0) throw new Error(`invalid damage amount: ${amount}`);
    const index = unclaimed.findIndex((item) => item.type === itemType);
    if (index < 0) continue;
    const [item] = unclaimed.splice(index, 1);
    total += amount * reimbursementRate(item);
  }
  return total;
}

/** Settles one damage event and reduces the policy's remaining cap. */
export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const afterDeductible = Math.max(0, coveredAmount(policy.items, damages) - DEDUCTIBLE);
  const payout = Math.min(Math.floor(afterDeductible), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
