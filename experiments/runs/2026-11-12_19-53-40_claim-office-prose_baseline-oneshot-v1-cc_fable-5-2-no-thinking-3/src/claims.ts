import { PERCENT, divideRoundingDown, multiplyExact, sumExact } from './money';
import type { ClaimResult, Damage, Item } from './types';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_LEVEL = 8;
const FULL_REIMBURSEMENT_PERCENT = 100;
const HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT = 50;
const NO_REIMBURSEMENT_PERCENT = 0;
// "dragon", "dragonscale", "dragon bone" – but not "snapdragon".
const DRAGON_MATERIAL = /\bdragon/i;

export interface Policy {
  readonly items: readonly Item[];
  remainingCap: number;
}

export function payoutCap(insuranceSum: number): number {
  return multiplyExact(insuranceSum, CAP_FACTOR);
}

/** Dragon material takes precedence over the reduction for high enchantment. */
export function reimbursementPercent(item: Item): number {
  if (item.material !== undefined && DRAGON_MATERIAL.test(item.material)) {
    return FULL_REIMBURSEMENT_PERCENT;
  }
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
    ? HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT
    : FULL_REIMBURSEMENT_PERCENT;
}

/**
 * A damage names only an item type. Types the policy does not cover are not
 * reimbursed; if several insured items of the type qualify for different
 * rates, the office settles at the lowest one.
 */
function damagePercent(items: readonly Item[], damage: Damage): number {
  const rates = items
    .filter((item) => item.type === damage.itemType)
    .map(reimbursementPercent);
  if (rates.length === 0) {
    return NO_REIMBURSEMENT_PERCENT;
  }
  return rates.reduce((lowest, rate) => Math.min(lowest, rate));
}

/**
 * Payout for one damage event in whole G, rounded down. The deductible is
 * taken once per event from the reimbursable amount; the result is limited
 * to what is left of the policy's cap.
 */
export function assessClaim(policy: Policy, damages: readonly Damage[]): ClaimResult {
  const reimbursable = sumExact(
    damages.map((damage) => multiplyExact(damage.amount, damagePercent(policy.items, damage))),
  );
  const afterDeductible = Math.max(0, reimbursable - DEDUCTIBLE * PERCENT);
  const payout = Math.min(divideRoundingDown(afterDeductible, PERCENT), policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
