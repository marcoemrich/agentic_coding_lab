import type { Incident, Policy } from './office.js';

/** Every damage event starts with this much of the loss, in G. */
export const DEDUCTIBLE = 100;
/** Damage to items this heavily enchanted is only partly covered (percent). */
export const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 50;
/** Total payout per policy is capped at this multiple of the insured sum. */
export const CAP_FACTOR = 2;
const TWO = 2;

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

/** True when the item is made of dragon material. */
function isDragonMade(material: string | undefined): boolean {
  return (material ?? '').toLowerCase() === 'dragon';
}

/**
 * Reimbursement factor (halves) for a damage entry, from the policy's items.
 *
 * Dragon-made items are reimbursed in full — even when heavily enchanted.
 * Items with enchantment level ≥ 8 are reimbursed at 50 %. Everything else
 * is reimbursed in full.
 */
function reimbursementFactor2(policy: Policy, itemType: string): number {
  const insured = policy.items.filter((i) => i.type === itemType);
  const dragonMade = insured.some((i) => isDragonMade(i.material));
  const highEnchantment = insured.some(
    (i) => (i.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_LEVEL,
  );
  return highEnchantment && !dragonMade ? 1 : TWO;
}

/**
 * Pays an incident out of a policy:
 *
 *   1. each damage entry is adjusted by its reimbursement factor;
 *   2. the 100 G deductible applies once per damage event;
 *   3. the payout is rounded down in the MHPCO's favor;
 *   4. the payout is cut to what is left of the policy cap (2× insured sum).
 *
 * The policy's remaining cap is updated in place.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  // Work in half-G units so the 50 % rate stays exact for odd amounts.
  let adjustedHalf = 0;
  for (const damage of incident.damages) {
    adjustedHalf += damage.amount * reimbursementFactor2(policy, damage.itemType);
  }
  const payableHalf = adjustedHalf - DEDUCTIBLE * TWO;
  const payable = payableHalf > 0 ? Math.floor(payableHalf / TWO) : 0;
  const payout = Math.min(payable, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
