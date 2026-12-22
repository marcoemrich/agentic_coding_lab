import type { Item } from "./office.js";

const insuranceValues: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
};
const capMultiplier = 2;
const deductible = 100;
const reducedReimbursementLevel = 8;
const reducedReimbursementRate = 0.5;

export type Policy = { items: Item[]; remainingCap: number };
export type Damage = { itemType: string; amount: number };
export type Incident = { cause: string; damages: Damage[] };

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValues[item.type], 0);
}

export function createPolicy(items: Item[]): Policy {
  return { items, remainingCap: insuranceSum(items) * capMultiplier };
}

function claimReimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= reducedReimbursementLevel ? reducedReimbursementRate : 1;
}

function reimbursableDamage(item: Item, amount: number): number {
  if (amount < 0) throw new Error("Damage amount must not be negative");
  return amount * claimReimbursementRate(item);
}

function takeCoveredItem(items: Item[], itemType: string): Item {
  const index = items.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`Item is not covered: ${itemType}`);
  return items.splice(index, 1)[0];
}

function incidentReimbursement(items: Item[], incident: Incident): number {
  const availableItems = [...items];
  return incident.damages.reduce((sum, damage) => {
    const item = takeCoveredItem(availableItems, damage.itemType);
    return sum + Math.max(0, reimbursableDamage(item, damage.amount) - deductible);
  }, 0);
}

export function processClaim(policy: Policy, incident: Incident) {
  const desired = incidentReimbursement(policy.items, incident);
  const payout = Math.floor(Math.min(desired, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
