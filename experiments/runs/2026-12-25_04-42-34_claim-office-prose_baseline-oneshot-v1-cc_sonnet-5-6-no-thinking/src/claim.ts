import { Item, lookup } from './catalog';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_LEVEL = 8;
const PERCENT = 100;
const HIGH_ENCHANTMENT_RATE = 50;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + lookup(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

/**
 * High enchantment halves the reimbursement, even for dragon material (in the
 * MHPCO's favour). Everything else, dragon material included, counts in full.
 */
function reimbursementPercent(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_RATE : PERCENT;
}

/** Pairs each damage with a distinct insured item of its type, in policy order. */
function damagedItems(items: Item[], damages: Damage[]): Item[] {
  const unclaimed = [...items];
  return damages.map(({ itemType }) => {
    const index = unclaimed.findIndex((item) => item.type === itemType);
    if (index < 0) throw new Error(`No (further) insured item of type: ${itemType}`);
    return unclaimed.splice(index, 1)[0];
  });
}

/** Settles one damage event and reduces the policy's remaining cap. */
export function settleClaim(policy: Policy, damages: Damage[]): number {
  const items = damagedItems(policy.items, damages);
  const reimbursable = damages.reduce((sum, { amount }, i) => {
    if (!Number.isInteger(amount) || amount < 0) throw new Error(`Invalid damage amount: ${amount}`);
    return sum + amount * reimbursementPercent(items[i]);
  }, 0);
  const afterDeductible = Math.max(0, Math.floor(reimbursable / PERCENT) - DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
