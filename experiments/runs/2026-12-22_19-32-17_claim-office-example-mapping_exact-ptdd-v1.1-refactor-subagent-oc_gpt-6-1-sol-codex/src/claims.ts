import type { Item } from "./premium.js";
import type { Policy } from "./policy.js";

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

export type Damage = { itemType: string; amount: number };

function payoutAfterDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}

function capClaimPayout(requestedPayout: number, remainingCap: number): number {
  return Math.min(requestedPayout, remainingCap);
}

function reimbursableDamage(item: Item, amount: number): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? amount * REDUCED_REIMBURSEMENT_RATE : amount;
}

function damagePayout(item: Item, amount: number): number {
  return payoutAfterDeductible(reimbursableDamage(item, amount));
}

function takeInsuredItem(items: Item[], itemType: string): Item {
  const index = items.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No insured item available: ${itemType}`);
  return items.splice(index, 1)[0];
}

function matchInsuredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const availableItems = [...items];
  return damages.map(damage => {
    const item = takeInsuredItem(availableItems, damage.itemType);
    return { item, amount: damage.amount };
  });
}

function requestedClaimPayout(items: Item[], damages: Damage[]): number {
  return matchInsuredDamages(items, damages).reduce((sum, damage) => sum + damagePayout(damage.item, damage.amount), 0);
}

function roundPayoutInOfficeFavor(unroundedPayout: number): number {
  return Math.floor(unroundedPayout);
}

function requireNonnegativeDamages(damages: Damage[]): void {
  for (const damage of damages) {
    if (damage.amount < 0) throw new Error("Damage amount cannot be negative");
  }
}

export function processClaim(policy: Policy, damages: Damage[]) {
  requireNonnegativeDamages(damages);
  const payout = roundPayoutInOfficeFavor(capClaimPayout(requestedClaimPayout(policy.items, damages), policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
