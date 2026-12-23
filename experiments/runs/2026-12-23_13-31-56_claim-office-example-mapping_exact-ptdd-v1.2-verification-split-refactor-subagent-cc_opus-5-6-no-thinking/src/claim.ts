import { insuranceSum } from "./price-list";
import { reimbursement } from "./reimbursement";

interface InsuredItem {
  type: string;
  enchantment?: number;
}

export interface Damage {
  itemType: string;
  amount: number;
}

interface CoveredDamage {
  damage: Damage;
  item: InsuredItem;
}

export interface Policy {
  items: InsuredItem[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const CAP_FACTOR = 2;

export function openPolicy(items: InsuredItem[]): Policy {
  return { items, remainingCap: payoutCap(items) };
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const coveredDamages = matchToCoveredItems(policy.items, damages);
  rejectNegativeAmounts(damages);
  const reimbursed = roundPayoutInMhpcoFavor(totalReimbursement(coveredDamages));
  const payout = drawFromCap(policy, reimbursed);
  return { payout, remainingCap: policy.remainingCap };
}

function drawFromCap(policy: Policy, desiredPayout: number): number {
  const payout = Math.min(desiredPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}

function roundPayoutInMhpcoFavor(payout: number): number {
  return Math.floor(payout);
}

function matchToCoveredItems(items: InsuredItem[], damages: Damage[]): CoveredDamage[] {
  const undamagedItems = [...items];
  return damages.map((damage) => ({ damage, item: takeCoveredItem(undamagedItems, damage) }));
}

function takeCoveredItem(undamagedItems: InsuredItem[], damage: Damage): InsuredItem {
  const position = undamagedItems.findIndex((item) => item.type === damage.itemType);
  if (position < 0) {
    throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
  }
  return undamagedItems.splice(position, 1)[0];
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative) {
    throw new Error(`Damage amount must not be negative: ${negative.amount}`);
  }
}

function totalReimbursement(coveredDamages: CoveredDamage[]): number {
  return coveredDamages.reduce(
    (sum, { damage, item }) => sum + reimbursement(damage.amount, item.enchantment),
    0,
  );
}

function payoutCap(items: InsuredItem[]): number {
  return CAP_FACTOR * insuranceSum(items);
}
