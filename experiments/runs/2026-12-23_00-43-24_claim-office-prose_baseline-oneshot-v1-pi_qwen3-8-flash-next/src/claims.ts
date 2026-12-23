/**
 * Claim processing: deductible per damage event, reimbursement factors for
 * special items, and a per-policy payout cap of twice the insurance sum.
 */
import type { DamageInput, Incident, ItemInput } from "./types";

export const DEDUCTIBLE = 100;
export const CAP_MULTIPLIER = 2;
export const HIGH_ENCHANTMENT_LEVEL = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
export const FULL_REIMBURSEMENT = 1;
export const DRAGON_MATERIAL_MARKER = "dragon";

/** An insurance contract created by a quote step. */
export interface Policy {
  items: ItemInput[];
  insuranceSum: number;
  remainingCap: number;
}

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

export function createPolicy(items: ItemInput[], insuranceSum: number): Policy {
  return {
    items,
    insuranceSum,
    remainingCap: insuranceSum * CAP_MULTIPLIER,
  };
}

/**
 * Process one damage event against a policy. The deductible applies once
 * per event; the payout is limited to the cap remaining on the policy,
 * which is then reduced by the payout.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  const reimbursable = incident.damages.reduce(
    (sum, damage) => sum + reimbursementFor(policy, damage),
    0,
  );
  const netOfDeductible = Math.max(0, reimbursable - DEDUCTIBLE);
  const payout = Math.min(netOfDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

/**
 * Reimbursed amount of one damaged position, rounded down in the MHPCO's
 * favour (it pays the customer).
 */
function reimbursementFor(policy: Policy, damage: DamageInput): number {
  const factor = reimbursementFactor(policy, damage.itemType);
  return Math.floor(damage.amount * factor);
}

/**
 * Looks the damaged item up among the policy's items by type. Dragon
 * material is reimbursed in full (even for highly enchanted items);
 * otherwise highly enchanted items (level >= 8) are reimbursed at 50 %;
 * everything else is reimbursed in full.
 */
function reimbursementFactor(policy: Policy, itemType: string): number {
  const damaged = policy.items.filter((item) => item.type === itemType);
  const dragonMade = damaged.some(isDragonMade);
  const highlyEnchanted = damaged.some(isHighlyEnchanted);
  if (highlyEnchanted && !dragonMade) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return FULL_REIMBURSEMENT;
}

function isDragonMade(item: ItemInput): boolean {
  return (item.material ?? "")
    .toLowerCase()
    .includes(DRAGON_MATERIAL_MARKER);
}

function isHighlyEnchanted(item: ItemInput): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}