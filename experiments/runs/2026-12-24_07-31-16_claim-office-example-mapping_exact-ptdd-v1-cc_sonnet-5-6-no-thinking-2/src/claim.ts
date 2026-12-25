import type { Item } from "./item.js";
import { priceListEntry } from "./price-list.js";

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;
const PERCENT = 100;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

function policyCap(insuredItems: Item[]): number {
  const insuranceSum = insuredItems.reduce((sum, item) => sum + priceListEntry(item).insuranceValue, 0);
  return insuranceSum * CAP_FACTOR;
}

function reimbursement(amount: number, item: Item): number {
  const isReduced = (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL;
  return isReduced ? (amount * REDUCED_REIMBURSEMENT_PERCENT) / PERCENT : amount;
}

function damagePayout(damage: Damage, item: Item): number {
  return Math.max(reimbursement(damage.amount, item) - DEDUCTIBLE, 0);
}

function assertValidDamage(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Negative damage amount: ${damage.amount}`);
  }
}

/** Each damage entry takes one insured item of its type, in policy order. */
function matchDamagedItems(damages: Damage[], insuredItems: Item[]): { damage: Damage; item: Item }[] {
  const unmatched = [...insuredItems];
  return damages.map((damage) => {
    assertValidDamage(damage);
    const position = unmatched.findIndex((item) => item.type === damage.itemType);
    if (position < 0) {
      throw new Error(`Damaged item not covered: ${damage.itemType}`);
    }
    const [item] = unmatched.splice(position, 1);
    return { damage, item };
  });
}

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function createPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

function drawFromCap(policy: Policy, desiredPayout: number): ClaimResult {
  const payout = Math.min(desiredPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function settleClaim(policy: Policy, incident: Incident): ClaimResult {
  const matched = matchDamagedItems(incident.damages, policy.insuredItems);
  const exactPayout = matched.reduce((sum, { damage, item }) => sum + damagePayout(damage, item), 0);
  return drawFromCap(policy, Math.floor(exactPayout));
}
