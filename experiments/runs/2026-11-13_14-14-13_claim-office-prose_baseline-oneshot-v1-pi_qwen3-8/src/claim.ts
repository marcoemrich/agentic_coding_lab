import {
  CAP_MULTIPLIER,
  ClaimResult,
  DEDUCTIBLE,
  Damage,
  DRAGON_MATERIAL,
  Incident,
  Item,
  Policy,
  VERY_HIGH_ENCHANTMENT_LEVEL,
  VERY_HIGH_ENCHANTMENT_REIMBURSEMENT,
} from './domain.js';

/**
 * Round whole G in the MHPCO's favor: for payouts (money the office
 * pays out) that means rounding down.
 */
export function roundDown(x: number): number {
  return Math.floor(x + 1e-9);
}

export function isMadeOfDragonMaterial(item: Item): boolean {
  return item.material === DRAGON_MATERIAL;
}

export function hasVeryHighEnchantment(item: Item): boolean {
  return (item.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_LEVEL;
}

/**
 * Find the insured item matching the damaged item type. If the policy
 * insures several items of the same type, the first one with notable
 * properties (dragon material or enchantment >= 8) wins, otherwise the
 * first match.
 */
export function findInsuredItem(policy: Policy, itemType: string): Item | undefined {
  const matches = policy.items.filter((item) => item.type === itemType);
  return (
    matches.find((item) => isMadeOfDragonMaterial(item) || hasVeryHighEnchantment(item)) ??
    matches[0]
  );
}

/**
 * Reimbursement rate for damage to a single item:
 * - dragon material is fully reimbursed,
 * - enchantment level >= 8 is reimbursed at 50%,
 * - everything else is fully reimbursed.
 */
export function reimbursementRate(item: Item | undefined): number {
  if (!item) return 1;
  if (isMadeOfDragonMaterial(item)) return 1;
  if (hasVeryHighEnchantment(item)) return VERY_HIGH_ENCHANTMENT_REIMBURSEMENT;
  return 1;
}

/**
 * Reimbursed amount for a single damage entry, rounded down (in the
 * MHPCO's favor).
 */
export function reimburseDamage(policy: Policy, damage: Damage): number {
  const item = findInsuredItem(policy, damage.itemType);
  return roundDown(damage.amount * reimbursementRate(item));
}

/**
 * Raw payout for one damage event: total reimbursement minus the 100 G
 * deductible per damage event, never negative.
 */
export function eventPayout(policy: Policy, incident: Incident): number {
  const reimbursed = incident.damages.reduce(
    (sum, damage) => sum + reimburseDamage(policy, damage),
    0,
  );
  return Math.max(0, reimbursed - DEDUCTIBLE);
}

/**
 * Process a claim against a policy. Applies the per-event deductible
 * and the per-policy cap of twice the insurance sum.
 *
 * @param alreadyPaidOut total payout already made against this policy.
 */
export function processClaim(policy: Policy, incident: Incident, alreadyPaidOut: number): ClaimResult {
  const cap = CAP_MULTIPLIER * policy.insuranceSum;
  const remainingBefore = Math.max(0, cap - alreadyPaidOut);
  const wanted = eventPayout(policy, incident);
  const payout = Math.min(wanted, remainingBefore);
  return { payout, remainingCap: remainingBefore - payout };
}
