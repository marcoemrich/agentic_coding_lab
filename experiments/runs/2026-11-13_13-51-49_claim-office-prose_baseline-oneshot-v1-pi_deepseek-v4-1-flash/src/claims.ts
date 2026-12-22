import {
  policyInsuranceSum,
  roundDownInFavor,
  type Item,
} from "./pricing.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;

const HIGH_ENCHANTMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_RATE = 0.5;
const FULL_RATE = 1;

export function policyCap(items: Item[]): number {
  return CAP_MULTIPLIER * policyInsuranceSum(items);
}

/**
 * The high-enchantment clause wins over the dragon-material clause, so an
 * item with enchantment >= 8 is reimbursed at 50 % even if it is dragon-made.
 * Every other item (dragon or not) is reimbursed in full.
 */
function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
    ? HIGH_ENCHANTMENT_RATE
    : FULL_RATE;
}

function findInsuredItem(
  items: Item[],
  used: Set<number>,
  type: string,
): number {
  for (let index = 0; index < items.length; index += 1) {
    if (!used.has(index) && items[index].type === type) {
      return index;
    }
  }
  throw new Error(`Damage refers to an item not covered by the policy: ${type}`);
}

function damageReimbursement(item: Item, damage: Damage): number {
  if (damage.amount < 0) {
    throw new Error("Damage amount must not be negative");
  }
  const gross = damage.amount * reimbursementRate(item);
  return Math.max(0, gross - DEDUCTIBLE);
}

/**
 * Settle one damage event against a policy.
 *
 * Each damage entry is matched to a distinct insured item of the same type
 * and carries its own deductible. The reimbursements are summed, then the
 * total payout is limited by the policy cap and rounded down in the
 * MHPCO's favor.
 */
export function processClaim(
  items: Item[],
  remainingCap: number,
  incident: Incident,
): ClaimOutcome {
  const used = new Set<number>();
  let desired = 0;
  for (const damage of incident.damages) {
    const index = findInsuredItem(items, used, damage.itemType);
    used.add(index);
    desired += damageReimbursement(items[index], damage);
  }
  const payout = roundDownInFavor(Math.min(desired, remainingCap));
  return { payout, remainingCap: remainingCap - payout };
}
