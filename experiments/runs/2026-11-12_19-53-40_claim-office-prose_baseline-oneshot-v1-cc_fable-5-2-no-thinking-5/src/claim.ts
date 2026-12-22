import { Amount } from './amount';
import { insuranceSum, normalizeType, type Item } from './items';

export interface Policy {
  readonly items: readonly Item[];
  /** What the MHPCO will still pay out at most on this policy, in G. */
  readonly remainingCap: number;
}

export interface Damage {
  readonly itemType: string;
  readonly amount: number;
}

export interface ClaimSettlement {
  readonly payout: number;
  readonly remainingCap: number;
}

const CAP_FACTOR = 2;
const DEDUCTIBLE_IN_G = 100;
const DEDUCTIBLE = Amount.of(DEDUCTIBLE_IN_G);
const FULL_REIMBURSEMENT_PERCENT = 100;
const HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 8;
const NO_REIMBURSEMENT_PERCENT = 0;
const DRAGON = 'dragon';

/** A fresh policy pays out at most twice its insurance sum over its lifetime. */
export function issuePolicy(items: readonly Item[]): Policy {
  return { items, remainingCap: CAP_FACTOR * insuranceSum(items) };
}

function isMadeOfDragon(item: Item): boolean {
  return item.material.toLowerCase().includes(DRAGON);
}

/**
 * Dragon material takes precedence over high enchantment: its damage is
 * fully reimbursed even at enchantment level 8 and above.
 */
function reimbursementPercent(item: Item): number {
  if (isMadeOfDragon(item)) return FULL_REIMBURSEMENT_PERCENT;
  if (item.enchantment >= HIGH_ENCHANTMENT_LEVEL) return HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT;
  return FULL_REIMBURSEMENT_PERCENT;
}

/**
 * A damage only names an item type. Damage to a type the policy does not
 * insure is not reimbursed at all; if several insured items of that type
 * qualify for different rates, the MHPCO applies the lowest one.
 */
function reimbursement(damage: Damage, policy: Policy): Amount {
  const damagedType = normalizeType(damage.itemType);
  const percents = policy.items
    .filter((item) => normalizeType(item.type) === damagedType)
    .map(reimbursementPercent);
  const percent = percents.length === 0 ? NO_REIMBURSEMENT_PERCENT : Math.min(...percents);
  return Amount.of(damage.amount).percent(percent);
}

/**
 * Settles one damage event: the reimbursements of all its damages, less the
 * deductible (once per event), rounded down in the MHPCO's favor and limited
 * to what is left of the policy's cap.
 */
export function settleClaim(policy: Policy, damages: readonly Damage[]): ClaimSettlement {
  const reimbursed = damages
    .map((damage) => reimbursement(damage, policy))
    .reduce((total, amount) => total.plus(amount), Amount.ZERO);
  const afterDeductible = reimbursed.minus(DEDUCTIBLE);
  const due = afterDeductible.isNegative() ? 0 : afterDeductible.roundDown();
  const payout = Math.min(due, policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
