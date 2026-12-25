import { Item, tariffFor } from './catalog.js';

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
const HIGH_ENCHANTMENT_FROM = 8;
const HIGH_ENCHANTMENT_RATE = 50;
const FULL_RATE = 100;
const PERCENT = 100;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + tariffFor(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

/**
 * Dragon material and everything ordinary is reimbursed in full. High
 * enchantment halves it, even for dragon material (in the MHPCO's favor).
 */
function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_FROM ? HIGH_ENCHANTMENT_RATE : FULL_RATE;
}

/** Each damage entry concerns a distinct insured item of the named type. */
function damagedItems(items: Item[], damages: Damage[]): Item[] {
  const unclaimed = [...items];
  return damages.map(({ itemType }) => {
    const index = unclaimed.findIndex((item) => item.type === itemType);
    if (index < 0) throw new Error(`No (further) insured item of type: ${itemType}`);
    return unclaimed.splice(index, 1)[0];
  });
}

/** Settles one damage event and reduces the policy's remaining cap. */
export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  if (damages.some((damage) => damage.amount < 0)) throw new Error('Damage amount must not be negative');
  const items = damagedItems(policy.items, damages);
  const hundredths = damages.reduce((sum, damage, i) => sum + damage.amount * reimbursementRate(items[i]), 0);
  const due = Math.max(0, Math.floor((hundredths - DEDUCTIBLE * PERCENT) / PERCENT));
  const payout = Math.min(due, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
