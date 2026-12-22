/**
 * Claim processing for the MHPCO.
 *
 * Rules (see prompt.md):
 *
 *  - A deductible of 100 G applies per damage event (i.e. per claim).
 *  - The total payout per policy is capped at twice the insurance sum.
 *  - Damage to items with enchantment level >= 8 is reimbursed at 50 %.
 *  - Damage to items made of dragon material is fully reimbursed.
 *  - Payouts are rounded down to whole G in the MHPCO's favour.
 */

import { insuredValue } from './pricing.js';
import type { Damage, Incident, Item } from './types.js';

/** Deductible per damage event in G. */
export const DEDUCTIBLE = 100;
/** The total payout of a policy is capped at this multiple of the insurance sum. */
export const CAP_FACTOR = 2;
/** Enchantment level from which on damages are reimbursed at 50 %. */
export const FULL_COVERAGE_ENCHANTMENT_LEVEL = 8;
/** Reimbursement rate for highly enchanted items. */
export const HIGHLY_ENCHANTED_RATE = 0.5;

/** An insurance policy created by a quote. */
export class Policy {
  /** The insured items. */
  readonly items: Item[];

  /** Sum insured of all items in G. */
  readonly insuranceSum: number;

  /** Maximum total payout of this policy in G (twice the insurance sum). */
  readonly cap: number;

  /** Amount already paid out on this policy in G. */
  paid = 0;

  constructor(items: Item[]) {
    this.items = items;
    this.insuranceSum = items.reduce((sum, item) => sum + insuredValue(item), 0);
    this.cap = this.insuranceSum * CAP_FACTOR;
  }

  /** Remaining payout capacity of the policy in G. */
  get remainingCap(): number {
    return Math.max(0, this.cap - this.paid);
  }

  /** Looks up the insured item of the given type. */
  itemOfType(type: string): Item | undefined {
    return this.items.find((item) => item.type === type);
  }
}

/** True if the item is made of dragon material. */
export function isDragonMaterial(material: string | undefined): boolean {
  return (material ?? '').toLowerCase().includes('dragon');
}

/**
 * Reimbursement for a single damage entry.
 *
 * Dragon material is always fully reimbursed, items with an enchantment level
 * of 8 or more are reimbursed at 50 %, everything else is fully reimbursed as
 * well.
 */
export function reimbursementFor(policy: Policy, damage: Damage): number {
  const item = policy.itemOfType(damage.itemType);

  if (item && isDragonMaterial(item.material)) {
    return Math.floor(damage.amount);
  }
  if (item && (item.enchantment ?? 0) >= FULL_COVERAGE_ENCHANTMENT_LEVEL) {
    return Math.floor(damage.amount * HIGHLY_ENCHANTED_RATE);
  }
  return Math.floor(damage.amount);
}

/** Result of a processed claim. */
export interface ClaimOutcome {
  /** Amount paid out in G. */
  payout: number;
  /** Remaining cap on the policy after this claim in G. */
  remainingCap: number;
}

/**
 * Processes a damage claim against a policy. The policy is updated with the
 * paid out amount.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  const reimbursed = incident.damages.reduce(
    (sum, damage) => sum + reimbursementFor(policy, damage),
    0,
  );

  const afterDeductible = Math.max(0, reimbursed - DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);

  policy.paid += payout;

  return { payout, remainingCap: policy.remainingCap };
}
