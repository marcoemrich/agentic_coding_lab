import type { Damage, Item, Policy } from './types.js';

const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const DRAGON_MATERIAL = 'dragon';

function damageReimbursement(damage: Damage, policy: Policy): number {
  const insured = policy.items.find((item: Item) => item.type === damage.itemType);
  if (!insured) {
    // Damage to an item that is not covered by the policy is not reimbursed.
    return 0;
  }
  if (insured.material === DRAGON_MATERIAL) {
    return damage.amount;
  }
  if ((insured.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_LEVEL) {
    return damage.amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return damage.amount;
}

export function processClaim(
  policy: Policy,
  damages: Damage[],
): { payout: number; remainingCap: number } {
  const total = damages.reduce((sum, damage) => sum + damageReimbursement(damage, policy), 0);
  const afterDeductible = Math.max(0, total - DEDUCTIBLE);
  const remainingBefore = policy.cap - policy.paidOut;
  const payout = Math.min(afterDeductible, remainingBefore);
  policy.paidOut += payout;
  return { payout, remainingCap: policy.cap - policy.paidOut };
}
