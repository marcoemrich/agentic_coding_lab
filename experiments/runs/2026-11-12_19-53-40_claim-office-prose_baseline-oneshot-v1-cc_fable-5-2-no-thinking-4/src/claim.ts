// Claim processing.
//
// Where the MHPCO regulations leave room for interpretation, this module
// reads them as follows:
// - A damage event is one incident (one claim step): the deductible is
//   subtracted once from the incident's total reimbursement, after the
//   per-item reimbursement rates have been applied. A payout is never negative.
// - Dragon material takes precedence over high enchantment: a dragon item is
//   fully reimbursed even at enchantment level 8 or above.
// - Damages name an item type only. If the policy holds several items of that
//   type, the least favorable reimbursement rate among them applies (in the
//   MHPCO's favor). Damage to item types the policy does not cover is not
//   reimbursed.
// - The insurance sum is the sum of the insurance values of all items in the
//   policy; payouts reduce the remaining cap, and a payout exceeding the
//   remaining cap is cut down to it.
// - Only the final payout is rounded (down, in the MHPCO's favor).

import {
  ONE,
  ZERO,
  floor,
  fraction,
  max,
  min,
  multiply,
  percent,
  subtract,
  sum,
  type Fraction,
} from './fraction';
import { priceOf } from './price-list';
import type { ClaimResult, Damage, Incident, Item } from './types';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;
const DRAGON = 'dragon';

export interface Policy {
  readonly items: readonly Item[];
  readonly insuranceSum: number;
  readonly remainingCap: number;
}

export function createPolicy(items: readonly Item[]): Policy {
  const insuranceSum = items.reduce((total, item) => total + priceOf(item.type).insuranceValue, 0);
  return { items, insuranceSum, remainingCap: CAP_FACTOR * insuranceSum };
}

function isDragonMaterial(item: Item): boolean {
  return item.material.toLowerCase().includes(DRAGON);
}

function reimbursementRate(item: Item): Fraction {
  if (isDragonMaterial(item)) {
    return ONE;
  }
  return item.enchantment >= REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL
    ? percent(REDUCED_REIMBURSEMENT_PERCENT)
    : ONE;
}

function reimbursement(policy: Policy, damage: Damage): Fraction {
  const rates = policy.items
    .filter((item) => item.type === damage.itemType)
    .map(reimbursementRate);
  if (rates.length === 0) {
    return ZERO;
  }
  return multiply(fraction(damage.amount), rates.reduce(min));
}

export function settleClaim(policy: Policy, incident: Incident): ClaimResult {
  const reimbursed = sum(incident.damages.map((damage) => reimbursement(policy, damage)));
  const afterDeductible = max(ZERO, subtract(reimbursed, fraction(DEDUCTIBLE)));
  const payout = Math.min(floor(afterDeductible), policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
