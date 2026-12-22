/**
 * MHPCO claim processing.
 *
 * Rules:
 *  - A deductible of 100 G applies per damage event (incident).
 *  - The total payout per policy is capped at twice the insurance sum.
 *  - Damage to items with enchantment level >= 8 is reimbursed at 50 % of
 *    the damage amount.
 *  - Damage to items made of dragon material is fully reimbursed.
 *
 * The enchantment level and material of the damaged items are taken from
 * the items the policy insures (the matching quote), matched by item type.
 * Damage to an item type not covered by the policy is not reimbursed.
 *
 * Payout per incident:
 *   covered  = sum over damages of floor(amount * rate)
 *   payout   = min(remainingCap, max(0, covered - deductible))
 *
 * The policy's remaining cap is reduced by the payout and shared across
 * all subsequent claims on the same policy.
 */

import type { Incident, ItemSpec } from './types.js';
import { totalInsuredValue } from './quote.js';

/** Deductible applied per damage event, in G. */
export const DEDUCTIBLE = 100;

/** Enchantment level at which damage is only half reimbursed. */
export const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;

/** Material that is always fully reimbursed. */
export const DRAGON_MATERIAL = 'dragon';

/** Lifetime payout cap as a multiple of the insurance sum. */
export const CAP_MULTIPLIER = 2;

/** Reimbursement rate for high-enchantment items. */
export const HIGH_ENCHANTMENT_RATE = 0.5;

export interface Policy {
  /** the items this policy insures (as quoted) */
  items: ItemSpec[];
  /** total insurance sum */
  insuredValue: number;
  /** lifetime payout cap: twice the insurance sum */
  cap: number;
  /** cap remaining after previous claims */
  remainingCap: number;
}

/** Create the policy backing a quote. */
export function createPolicy(items: ItemSpec[]): Policy {
  const insuredValue = totalInsuredValue(items);
  const cap = CAP_MULTIPLIER * insuredValue;
  return { items, insuredValue, cap, remainingCap: cap };
}

/**
 * Reimbursement rate for damage to an item of the given type under this
 * policy, or null if the policy does not insure that item type.
 *
 * Dragon material is fully reimbursed and takes precedence; items with
 * enchantment level >= 8 are reimbursed at 50 %; everything else insured
 * is fully reimbursed.
 */
export function reimbursementRate(policy: Policy, itemType: string): number | null {
  const matching = policy.items.filter((item) => item.type === itemType);
  if (matching.length === 0) {
    return null;
  }
  if (matching.some((item) => item.material === DRAGON_MATERIAL)) {
    return 1;
  }
  if (matching.some((item) => (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_LEVEL)) {
    return HIGH_ENCHANTMENT_RATE;
  }
  return 1;
}

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

/**
 * Process one damage event against a policy.
 * Mutates the policy's remaining cap and returns the outcome.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  let covered = 0;
  for (const damage of incident.damages) {
    const rate = reimbursementRate(policy, damage.itemType);
    if (rate !== null) {
      covered += Math.floor(damage.amount * rate);
    }
  }
  const afterDeductible = Math.max(0, covered - DEDUCTIBLE);
  const payout = Math.min(policy.remainingCap, afterDeductible);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
