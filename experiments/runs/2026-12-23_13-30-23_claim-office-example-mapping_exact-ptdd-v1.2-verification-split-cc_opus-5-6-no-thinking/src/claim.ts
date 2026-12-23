import { payOut } from "./policy.js";
import type { Policy } from "./policy.js";
import type { ClaimResult, Damage, Item } from "./scenario.js";

const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_LEVEL = 8;
const HALF = 0.5;

function reimbursementRate(damagedItem: Item): number {
  return (damagedItem.enchantment ?? 0) >= HALF_REIMBURSEMENT_LEVEL ? HALF : 1;
}

function reimbursement(damage: Damage, damagedItem: Item): number {
  return Math.max(0, damage.amount * reimbursementRate(damagedItem) - DEDUCTIBLE);
}

function takeCoveredItem(damage: Damage, undamagedItems: Item[]): Item {
  const index = undamagedItems.findIndex((item) => item.type === damage.itemType);
  if (index < 0) {
    throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
  }
  return undamagedItems.splice(index, 1)[0];
}

function rejectNegativeDamages(damages: Damage[]): void {
  if (damages.some((damage) => damage.amount < 0)) {
    throw new Error("Damage amount must not be negative");
  }
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeDamages(damages);
  const undamagedItems = [...policy.items];
  const desiredPayout = damages.reduce(
    (sum, damage) => sum + reimbursement(damage, takeCoveredItem(damage, undamagedItems)),
    0,
  );
  return payOut(policy, desiredPayout);
}
