import { Damage, Item } from "./types.js";
import { priceOf } from "./price-list.js";

/** Deductible applied per damage event (that is, per damaged item), in G. */
export const DEDUCTIBLE = 100;
/** The payout per policy is capped at this multiple of the insurance sum. */
export const CAP_MULTIPLIER = 2;
/** Enchantment level at which the reduced reimbursement clause applies. */
export const HIGH_ENCHANT_PAYOUT_LEVEL = 8;
/** Reimbursement rate for highly enchanted items. */
export const HIGH_ENCHANT_PAYOUT_RATE = 0.5;
/** Material that is always reimbursed in full. */
export const DRAGON_MATERIAL = "dragon";

/** Total insurance value of a policy's items, in G. */
export const insuranceSum = (items: Item[]): number =>
  items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);

/** Initial payout cap of a policy: twice its insurance sum. */
export const initialCap = (items: Item[]): number => insuranceSum(items) * CAP_MULTIPLIER;

/**
 * Reimbursement rate for an item. Damage to highly enchanted items is only
 * half reimbursed; dragon material is fully reimbursed. When both clauses
 * apply the high-enchantment clause wins.
 */
export const reimbursementRate = (item: Item): number =>
  (item.enchantment ?? 0) >= HIGH_ENCHANT_PAYOUT_LEVEL ? HIGH_ENCHANT_PAYOUT_RATE : 1;

/**
 * Pairs each damage entry with a distinct insured item of the same type.
 * A damage entry that cannot be matched to an insured item invalidates the
 * whole claim.
 */
export const matchDamages = (damages: Damage[], items: Item[]): Array<[Damage, Item]> => {
  const available = new Map<string, Item[]>();
  for (const item of items) {
    const bucket = available.get(item.type) ?? [];
    bucket.push(item);
    available.set(item.type, bucket);
  }
  return damages.map((damage) => {
    if (damage.amount < 0) {
      throw new Error(`damage amount must not be negative: ${damage.amount}`);
    }
    const item = available.get(damage.itemType)?.shift();
    if (!item) {
      throw new Error(`damage refers to an item not covered by the policy: ${damage.itemType}`);
    }
    return [damage, item];
  });
};

/** Raw payout for one damage entry: reimbursement minus the deductible. */
export const damagePayout = (damage: Damage, item: Item): number =>
  Math.max(0, damage.amount * reimbursementRate(item) - DEDUCTIBLE);

/** Sum of all damage payouts before the policy cap is applied. */
export const rawPayout = (damages: Damage[], items: Item[]): number =>
  matchDamages(damages, items).reduce((sum, [damage, item]) => sum + damagePayout(damage, item), 0);

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

/**
 * Applies a claim against the cap remaining on a policy. The payout is rounded
 * down (in the MHPCO's favour) and never exceeds the remaining cap.
 */
export const settleClaim = (
  damages: Damage[],
  items: Item[],
  remainingCap: number,
): ClaimOutcome => {
  const desired = rawPayout(damages, items);
  const payout = Math.max(0, Math.floor(Math.min(desired, remainingCap)));
  return { payout, remainingCap: remainingCap - payout };
};
