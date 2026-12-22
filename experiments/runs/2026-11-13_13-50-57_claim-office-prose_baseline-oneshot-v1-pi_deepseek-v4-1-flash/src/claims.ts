/** Claim processing for MHPCO policies. */
import { ClaimRejectedError, UnknownItemTypeError } from './errors';
import { insuranceSum, isKnownType } from './pricing';
import type { Damage, Incident, Item } from './types';

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const HIGH_ENCHANTMENT_THRESHOLD = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const FULL_REIMBURSEMENT = 1;
const ZERO = 0;

export interface Policy {
  items: Item[];
  insuranceSum: number;
  cap: number;
  paidOut: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export function createPolicy(items: Item[]): Policy {
  const sum = insuranceSum(items);
  return { items, insuranceSum: sum, cap: sum * CAP_MULTIPLIER, paidOut: ZERO };
}

/**
 * Share of the damage the office covers. Damage to highly enchanted items is
 * halved; everything else — dragon material included — is reimbursed in full.
 * When both clauses apply, the high-enchantment clause wins.
 */
function coverageRate(item: Item): number {
  const highlyEnchanted = (item.enchantment ?? ZERO) >= HIGH_ENCHANTMENT_THRESHOLD;
  return highlyEnchanted ? HIGH_ENCHANTMENT_REIMBURSEMENT : FULL_REIMBURSEMENT;
}

function validateDamage(damage: Damage): void {
  if (!isKnownType(damage.itemType)) throw new UnknownItemTypeError(damage.itemType);
  if (damage.amount < ZERO) throw new ClaimRejectedError(`negative damage amount: ${damage.amount}`);
}

/** Pair each damage entry with a distinct insured item of the same type. */
function matchDamages(items: Item[], damages: Damage[]): Array<{ item: Item; damage: Damage }> {
  const available = new Map<string, Item[]>();
  for (const item of items) {
    const bucket = available.get(item.type) ?? [];
    bucket.push(item);
    available.set(item.type, bucket);
  }
  return damages.map((damage) => {
    validateDamage(damage);
    const bucket = available.get(damage.itemType);
    if (!bucket || bucket.length === ZERO) {
      throw new ClaimRejectedError(`no insured item of type: ${damage.itemType}`);
    }
    return { item: bucket.shift() as Item, damage };
  });
}

function reimbursable(item: Item, amount: number): number {
  return Math.max(ZERO, coverageRate(item) * amount - DEDUCTIBLE);
}

export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const matched = matchDamages(policy.items, incident.damages);
  const desired = matched.reduce(
    (total, entry) => total + reimbursable(entry.item, entry.damage.amount),
    ZERO,
  );
  const remainingBefore = policy.cap - policy.paidOut;
  const payout = Math.min(Math.floor(desired), remainingBefore);
  policy.paidOut += payout;
  return { payout, remainingCap: policy.cap - policy.paidOut };
}
