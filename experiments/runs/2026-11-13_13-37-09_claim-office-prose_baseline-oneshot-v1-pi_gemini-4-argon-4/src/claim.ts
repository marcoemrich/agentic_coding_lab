import {
  CLAIM_DEDUCTIBLE,
  DRAGON_MATERIAL,
  EPSILON,
  HIGH_ENCHANTMENT_CLAIM_THRESHOLD,
  HIGH_ENCHANTMENT_REIMBURSEMENT_RATE,
} from './constants.js';
import { ClaimResult, DamageEntry, Incident, InsuredItem, Policy } from './types.js';

function isDragonMaterial(item: InsuredItem): boolean {
  return Boolean(item.material?.toLowerCase().includes(DRAGON_MATERIAL));
}

function getReimbursementRate(item?: InsuredItem): number {
  if (!item || isDragonMaterial(item)) {
    return 1;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT_RATE;
  }
  return 1;
}

function findMatchingItem(damage: DamageEntry, items: InsuredItem[], usedIndices: Set<number>): InsuredItem | undefined {
  const unusedIndex = items.findIndex((item, idx) => item.type === damage.itemType && !usedIndices.has(idx));
  if (unusedIndex !== -1) {
    usedIndices.add(unusedIndex);
    return items[unusedIndex];
  }
  return items.find((item) => item.type === damage.itemType);
}

export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const usedIndices = new Set<number>();

  let coveredDamage = 0;
  for (const damage of incident.damages) {
    const matchedItem = findMatchingItem(damage, policy.items, usedIndices);
    const rate = getReimbursementRate(matchedItem);
    coveredDamage += damage.amount * rate;
  }

  const afterDeductible = Math.max(0, coveredDamage - CLAIM_DEDUCTIBLE);
  const roundedClaim = Math.floor(afterDeductible + EPSILON);
  const payout = Math.min(roundedClaim, policy.remainingCap);

  policy.remainingCap -= payout;

  return {
    payout,
    remainingCap: policy.remainingCap,
  };
}
