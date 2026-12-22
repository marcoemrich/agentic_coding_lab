// Claim processing.
//
// Reading of the MHPCO regulations where the prose leaves room:
// - The 100 G deductible applies per damage event, i.e. once per entry in the
//   `damages` array (once per damaged item). A damage entry never produces a
//   negative reimbursement.
// - High enchantment (level >= 8) halves the damage, and that clause wins over
//   the dragon-material clause when both apply.
// - Dragon material is reimbursed in full. So is every other item, so the
//   dragon clause only confirms the default rate.
// - Damages name an item type only. If the policy holds several items of that
//   type, the least favourable reimbursement rate among them applies (in the
//   MHPCO's favour). Damage to item types the policy does not cover is not
//   reimbursed.
// - The insurance sum is the sum of the insurance values of all items in the
//   policy; payouts reduce the remaining cap, and a payout exceeding the
//   remaining cap is cut down to it.
// - Intermediate amounts stay exact; only the final payout is rounded (down,
//   in the MHPCO's favour).

import {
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
const HIGH_ENCHANTMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT = 50;
const FULL_REIMBURSEMENT_PERCENT = 100;

export interface Policy {
  readonly items: readonly Item[];
  readonly insuranceSum: number;
  readonly remainingCap: number;
}

export function createPolicy(items: readonly Item[]): Policy {
  const insuranceSum = items.reduce(
    (total, item) => total + priceOf(item.type).insuranceValue,
    0,
  );
  return { items, insuranceSum, remainingCap: CAP_FACTOR * insuranceSum };
}

function reimbursementRate(item: Item): Fraction {
  // The dragon-material clause grants full reimbursement, which is also the
  // default rate, so it only ever confirms the outcome. The high-enchantment
  // clause is the one that changes it, and it wins when both apply.
  const highlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
  return highlyEnchanted
    ? percent(HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT)
    : percent(FULL_REIMBURSEMENT_PERCENT);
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

function damagePayout(policy: Policy, damage: Damage): Fraction {
  return max(
    ZERO,
    subtract(reimbursement(policy, damage), fraction(DEDUCTIBLE)),
  );
}

export function settleClaim(policy: Policy, incident: Incident): ClaimResult {
  const reimbursed = sum(
    incident.damages.map((damage) => damagePayout(policy, damage)),
  );
  const payout = Math.min(floor(reimbursed), policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
