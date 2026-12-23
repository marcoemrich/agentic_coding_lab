import type { ClaimResult, Damage, InsuredItem } from "./claimOffice.js";
import { isComponent } from "./itemCatalog.js";

const MAIN_ITEM_INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
};
const COMPONENT_INSURANCE_VALUE = 250;
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT_CLAUSE_LEVEL = 8;
const FULL_REIMBURSEMENT_RATE = 1;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;

export interface Policy {
  items: InsuredItem[];
  remainingCap: number;
}

function insuranceValue(item: InsuredItem): number {
  return isComponent(item.type) ? COMPONENT_INSURANCE_VALUE : MAIN_ITEM_INSURANCE_VALUES[item.type];
}

function insuranceSum(items: InsuredItem[]): number {
  return items.reduce((sum, item) => sum + insuranceValue(item), 0);
}

function reimbursementRate(item: InsuredItem): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAUSE_LEVEL ? HIGH_ENCHANTMENT_REIMBURSEMENT_RATE : FULL_REIMBURSEMENT_RATE;
}

function takeCoveredItem(undamagedItems: InsuredItem[], itemType: string): InsuredItem {
  const index = undamagedItems.findIndex((insured) => insured.type === itemType);
  if (index === -1) {
    throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
  }
  return undamagedItems.splice(index, 1)[0];
}

interface CoveredDamage {
  damage: Damage;
  item: InsuredItem;
}

function rejectNegativeDamage(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Damage amount must not be negative: ${damage.itemType} ${damage.amount}`);
  }
}

function matchDamagesToCoveredItems(policy: Policy, damages: Damage[]): CoveredDamage[] {
  const undamagedItems = [...policy.items];
  return damages.map((damage) => ({ damage, item: takeCoveredItem(undamagedItems, damage.itemType) }));
}

function damagePayout({ damage, item }: CoveredDamage): number {
  return damage.amount * reimbursementRate(item) - DEDUCTIBLE;
}

function roundPayoutInMHPCOFavor(payout: number): number {
  return Math.floor(payout);
}

export function openPolicy(items: InsuredItem[]): Policy {
  return { items, remainingCap: insuranceSum(items) * CAP_MULTIPLIER };
}

function desiredPayout(policy: Policy, damages: Damage[]): number {
  const coveredDamages = matchDamagesToCoveredItems(policy, damages);
  return roundPayoutInMHPCOFavor(coveredDamages.reduce((sum, covered) => sum + damagePayout(covered), 0));
}

function limitToRemainingCap(policy: Policy, desired: number): number {
  return Math.min(desired, policy.remainingCap);
}

export function processClaim(policy: Policy, damages: Damage[]): ClaimResult {
  damages.forEach(rejectNegativeDamage);
  const payout = limitToRemainingCap(policy, desiredPayout(policy, damages));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
