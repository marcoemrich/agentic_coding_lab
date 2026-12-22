import type { Damage, Incident, Item } from './types.js';
import { DEDUCTIBLE, VERY_HIGH_ENCHANTMENT_LEVEL } from './pricing.js';

/** The total payout per policy is capped at twice the insurance sum. */
const CAP_MULTIPLE = 2;
/** Reimbursement rate for damage to items with enchantment level >= 8. */
const VERY_HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;

/** A policy created by a quote step. */
export interface Policy {
  items: Item[];
  insuranceSum: number;
  /** Total cap on payouts: twice the insurance sum. */
  cap: number;
  /** Amount already paid out. */
  paidOut: number;
}

export function createPolicy(items: Item[], insuranceSum: number): Policy {
  return {
    items,
    insuranceSum,
    cap: CAP_MULTIPLE * insuranceSum,
    paidOut: 0,
  };
}

/** Reimbursement rate for one damage entry, based on the insured item it concerns. */
function reimbursementRate(item: Item | undefined): number {
  if (item === undefined) return 1;
  if (item.material === 'dragon') return 1;
  if ((item.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_LEVEL) {
    return VERY_HIGH_ENCHANTMENT_REIMBURSEMENT_RATE;
  }
  return 1;
}

export interface ClaimComputation {
  payout: number;
  remainingCap: number;
}

/**
 * Processes a claim against a policy: applies the reimbursement rules,
 * subtracts the per-event deductible, enforces the payout cap, and rounds
 * the payout in the MHPCO's favor (down).
 */
export function processClaim(policy: Policy, incident: Incident): ClaimComputation {
  const itemByType = new Map<string, Item>();
  for (const item of policy.items) {
    if (!itemByType.has(item.type)) itemByType.set(item.type, item);
  }

  let reimbursable = 0;
  for (const damage of incident.damages) {
    reimbursable += damage.amount * reimbursementRate(itemByType.get(damage.itemType));
  }

  let payout = Math.floor(reimbursable) - DEDUCTIBLE;
  if (payout < 0) payout = 0;

  const remainingBefore = policy.cap - policy.paidOut;
  if (payout > remainingBefore) payout = remainingBefore;

  policy.paidOut += payout;

  return { payout, remainingCap: policy.cap - policy.paidOut };
}
