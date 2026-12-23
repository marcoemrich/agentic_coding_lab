import { insuranceValueFor } from './catalog';
import type { ClaimResult, Damage, Incident, Item, Policy, QuoteResult } from './types';
import { calculatePremium } from './premium';
import type { Customer } from './types';

export const DEDUCTIBLE = 100;
export const POLICY_CAP_MULTIPLIER = 2;
export const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
export const DRAGON_REIMBURSEMENT = 1;
export const STANDARD_REIMBURSEMENT = 1;
const ROUNDING_EPSILON = 1e-9;

function roundDownInOfficeFavor(value: number): number {
  return Math.floor(value + ROUNDING_EPSILON);
}

function findItem(items: Item[], itemType: string): Item | undefined {
  return items.find((item) => item.type === itemType);
}

function reimbursementRate(item: Item | undefined): number {
  if (item?.material?.toLowerCase() === 'dragon') {
    return DRAGON_REIMBURSEMENT;
  }
  if ((item?.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return STANDARD_REIMBURSEMENT;
}

function coveredDamage(damages: Damage[], items: Item[]): number {
  return damages.reduce((total, damage) => {
    const item = findItem(items, damage.itemType);
    return total + damage.amount * reimbursementRate(item);
  }, 0);
}

export function createPolicy(items: Item[], customer: Customer): Policy {
  const insuranceSum = items.reduce(
    (total, item) => total + insuranceValueFor(item.type),
    0,
  );
  return {
    items,
    insuranceSum,
    remainingCap: insuranceSum * POLICY_CAP_MULTIPLIER,
  };
}

export function quotePolicy(
  items: Item[],
  customer: Customer,
  isFirstContract: boolean,
): QuoteResult {
  return { premium: calculatePremium(items, customer, isFirstContract) };
}

export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const covered = coveredDamage(incident.damages, policy.items);
  const afterDeductible = Math.max(0, covered - DEDUCTIBLE);
  const payout = Math.min(roundDownInOfficeFavor(afterDeductible), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
