import { roundDownForOffice } from "./rounding.js";
import type { Damage, Incident, ItemInput, Policy } from "./types.js";

/** Deductible that applies per damage event (100 G). */
export const DEDUCTIBLE = 100;
/** Enchantment level from which damage is only reimbursed at half (>= 8). */
export const VERY_HIGH_ENCHANTMENT_LEVEL = 8;
/** Reimbursement rate for highly enchanted items (50 %). */
export const HALF_REIMBURSEMENT = 0.5;
/** Factor by which the total payout cap exceeds the insurance sum. */
export const CAP_FACTOR = 2;

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

export function isDragonMaterial(material: string | undefined): boolean {
  return typeof material === "string" && material.toLowerCase().includes("dragon");
}

function matchesType(items: ItemInput[], itemType: string): ItemInput[] {
  const needle = itemType.toLowerCase();
  return items.filter((item) => item.type.toLowerCase() === needle);
}

/** Reimbursement factor for a single damaged item. */
export function reimbursementFactor(damage: Damage, policy: Policy): number {
  const direct = damage as Damage & { material?: string; enchantment?: number };
  if (isDragonMaterial(direct.material)) {
    return 1;
  }
  if ((direct.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_LEVEL) {
    return HALF_REIMBURSEMENT;
  }

  const candidates = matchesType(policy.items, damage.itemType);
  if (candidates.some((item) => isDragonMaterial(item.material))) {
    return 1;
  }
  if (candidates.some((item) => (item.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_LEVEL)) {
    return HALF_REIMBURSEMENT;
  }
  return 1;
}

/** Reimbursed amount of a single damage entry, rounded in the MHPCO's favour. */
export function reimbursedAmount(damage: Damage, policy: Policy): number {
  return roundDownForOffice(damage.amount * reimbursementFactor(damage, policy));
}

/** Processes a claim against a policy and updates the remaining cap. */
export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  let covered = 0;
  for (const damage of incident.damages) {
    covered += reimbursedAmount(damage, policy);
  }
  const payable = Math.max(0, covered - DEDUCTIBLE);
  const payout = Math.min(payable, policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}

/** Creates a policy for the given insurance sum. */
export function createPolicy(insuranceSum: number, items: ItemInput[]): Policy {
  return {
    insuranceSum,
    remainingCap: insuranceSum * CAP_FACTOR,
    items,
  };
}
