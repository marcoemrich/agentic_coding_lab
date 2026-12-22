import type { Damage, Item } from './types.js';

export const DEDUCTIBLE = 100;
export const HIGH_ENCHANTMENT_THRESHOLD = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
export const CAP_MULTIPLIER = 2;

export interface Policy {
  readonly items: Item[];
  readonly insuranceSum: number;
  readonly cap: number;
  paidOut: number;
}

export function createPolicy(items: Item[], insuranceSum: number): Policy {
  return { items, insuranceSum, cap: insuranceSum * CAP_MULTIPLIER, paidOut: 0 };
}

/**
 * Fraction of the damage the policy reimburses for this item.
 *
 * Standard damage and dragon material are reimbursed in full; the
 * high-enchantment clause halves the reimbursement and takes precedence
 * when both clauses could apply.
 */
export function reimbursementRate(item: Item): number {
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return 1;
}

function matchesType(item: Item, itemType: string): boolean {
  return item.type === itemType;
}

/**
 * Assigns each damage entry to a distinct insured item of the same type.
 * Throws when the policy does not cover that many items of the type.
 */
export function matchDamages(policy: Policy, damages: Damage[]): Item[] {
  const available = policy.items.map((item) => ({ item, used: false }));
  const matched: Item[] = [];

  for (const damage of damages) {
    if (damage.amount < 0) {
      throw new Error(`Negative damage amount for ${damage.itemType}`);
    }
    const slot = available.find(
      (candidate) => !candidate.used && matchesType(candidate.item, damage.itemType),
    );
    if (!slot) {
      throw new Error(`Damage refers to uninsured item: ${damage.itemType}`);
    }
    slot.used = true;
    matched.push(slot.item);
  }
  return matched;
}

function reimbursable(damage: Damage, item: Item): number {
  const gross = damage.amount * reimbursementRate(item);
  return Math.max(0, gross - DEDUCTIBLE);
}

export interface ClaimOutcome {
  readonly payout: number;
  readonly remainingCap: number;
}

export function processClaim(policy: Policy, damages: Damage[]): ClaimOutcome {
  const items = matchDamages(policy, damages);
  const claimed = damages.reduce(
    (total, damage, index) => total + reimbursable(damage, items[index]!),
    0,
  );

  const remainingCap = Math.max(0, policy.cap - policy.paidOut);
  const payout = Math.min(Math.floor(claimed), remainingCap);
  policy.paidOut += payout;

  return { payout, remainingCap: remainingCap - payout };
}
