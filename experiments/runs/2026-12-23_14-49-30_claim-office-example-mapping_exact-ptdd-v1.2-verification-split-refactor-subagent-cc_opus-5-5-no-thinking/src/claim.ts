import type { ClaimResult, ClaimStep, Damage, Item } from "./claim-office.js";
import { INSURANCE_VALUES } from "./price-list.js";

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_CLAUSE_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;

function insuranceSumOf(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}

export function payoutCapOf(policyItems: Item[]): number {
  return insuranceSumOf(policyItems) * CAP_FACTOR;
}

function reimbursementRateOf(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAUSE_LEVEL ? HIGH_ENCHANTMENT_REIMBURSEMENT_RATE : 1;
}

function damagePayoutOf(damage: Damage, damagedItem: Item): number {
  return damage.amount * reimbursementRateOf(damagedItem) - DEDUCTIBLE;
}

function takeInsuredItemOf(damage: Damage, unclaimedItems: Item[]): Item {
  const index = unclaimedItems.findIndex((item) => item.type === damage.itemType);
  if (index === -1) {
    throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
  }
  return unclaimedItems.splice(index, 1)[0];
}

function assertNonNegativeDamageAmounts(damages: Damage[]): void {
  const invalid = damages.find((damage) => damage.amount < 0);
  if (invalid) {
    throw new Error(`Damage amount must not be negative: ${invalid.amount}`);
  }
}

// Each damage entry is charged against its own insured item; one item cannot absorb two damages.
function damagedItemsOf(damages: Damage[], policyItems: Item[]): Item[] {
  const unclaimedItems = [...policyItems];
  return damages.map((damage) => takeInsuredItemOf(damage, unclaimedItems));
}

function claimPayoutOf(damages: Damage[], policyItems: Item[]): number {
  const damagedItems = damagedItemsOf(damages, policyItems);
  return damages.reduce((sum, damage, index) => sum + damagePayoutOf(damage, damagedItems[index]), 0);
}

function payoutRoundedInMhpcoFavor(payout: number): number {
  return Math.floor(payout);
}

export function claim(step: ClaimStep, policyItems: Item[], remainingCap: number): ClaimResult {
  assertNonNegativeDamageAmounts(step.incident.damages);
  const desiredPayout = payoutRoundedInMhpcoFavor(claimPayoutOf(step.incident.damages, policyItems));
  const payout = Math.min(desiredPayout, remainingCap);
  return { payout, remainingCap: remainingCap - payout };
}
