import {
  DEDUCTIBLE_PER_EVENT,
  DRAGON_MATERIAL_KEYWORD,
  FLOAT_EPSILON,
  HIGH_ENCHANTMENT_CLAIM_THRESHOLD,
  HIGH_ENCHANTMENT_REIMBURSEMENT_RATE,
} from './constants.js';
import type { PolicyState } from './quote.js';
import type { ClaimResult, DamageEntry, Incident, InsuredItem } from './types.js';

function isDragonMaterial(material?: string): boolean {
  if (!material) {
    return false;
  }
  return material.toLowerCase().includes(DRAGON_MATERIAL_KEYWORD);
}

function getItemReimbursementRate(item: InsuredItem): number {
  if (isDragonMaterial(item.material)) {
    return 1;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT_RATE;
  }
  return 1;
}

function matchInsuredItem(
  damage: DamageEntry,
  items: InsuredItem[],
  usedIndices: Set<number>,
): InsuredItem | undefined {
  const targetType = damage.itemType.toLowerCase();
  for (let i = 0; i < items.length; i++) {
    if (!usedIndices.has(i) && items[i].type.toLowerCase() === targetType) {
      usedIndices.add(i);
      return items[i];
    }
  }
  return items.find((item) => item.type.toLowerCase() === targetType);
}

function calculateReimbursableTotal(incident: Incident, policyItems: InsuredItem[]): number {
  const usedIndices = new Set<number>();
  let total = 0;

  for (const damage of incident.damages) {
    const matchedItem = matchInsuredItem(damage, policyItems, usedIndices);
    if (matchedItem) {
      const rate = getItemReimbursementRate(matchedItem);
      total += Math.floor(damage.amount * rate + FLOAT_EPSILON);
    }
  }
  return total;
}

export function processClaim(policy: PolicyState, incident: Incident): ClaimResult {
  const reimbursable = calculateReimbursableTotal(incident, policy.items);
  const afterDeductible = Math.max(0, reimbursable - DEDUCTIBLE_PER_EVENT);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;

  return {
    payout,
    remainingCap: policy.remainingCap,
  };
}
