import type { Damage, Policy, QuoteItem } from './types.js';
import { insuranceSum } from './pricing.js';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;

const HIGH_ENCHANTMENT_THRESHOLD = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

/** Material check: dragon material is fully reimbursed. */
export function isDragonMaterial(material?: string): boolean {
  return (material ?? '').toLowerCase().includes('dragon');
}

/** Reimbursable amount for a single damage line, before the deductible. */
export function reimbursableDamage(damage: Damage, policy: Policy): number {
  const item = policy.items.find((i) => i.type === damage.itemType);
  if (!item) {
    // Damage to an item type not covered by this policy is not reimbursed.
    return 0;
  }
  if (isDragonMaterial(item.material)) {
    return damage.amount;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    return damage.amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return damage.amount;
}

/**
 * Process one damage event against a policy.
 *
 * A 100 G deductible applies per damage event; the payout is capped by
 * the remaining cap on the policy (twice the insurance sum). Mutates the
 * policy's remaining cap.
 */
export function processClaim(policy: Policy, damages: Damage[]): { payout: number; remainingCap: number } {
  let payout = damages.reduce((sum, d) => sum + reimbursableDamage(d, policy), 0);
  payout = Math.max(0, payout - DEDUCTIBLE);
  payout = Math.min(payout, policy.remainingCap);

  policy.remainingCap -= payout;

  return { payout: Math.round(payout), remainingCap: policy.remainingCap };
}

/** Create a policy from the quoted items, with its payout cap. */
export function createPolicy(items: QuoteItem[]): Policy {
  const sum = insuranceSum(items);
  return {
    items,
    insuranceSum: sum,
    remainingCap: CAP_FACTOR * sum,
  };
}
