/* eslint-disable no-magic-numbers */
import { isComponent, isMainItem } from "./pricing.js";
import { Damage, Item, Policy } from "./types.js";

/** The deductible applies to every damage event. */
export const DEDUCTIBLE = 100;

/** Enchantment level from which on damages are reimbursed at 50 %. */
export const HIGHLY_ENCHANTED = 8;

/** The payout of a policy is capped at twice its insurance sum. */
export const CAP_FACTOR = 2;

/** Floating point tolerance used when rounding. */
const EPSILON = 1e-9;

/**
 * The reimbursement factor of an item.
 *
 * Highly enchanted items (enchantment level >= 8) are reimbursed at 50 %,
 * everything else — dragon material in particular — is reimbursed in full.
 */
export function reimbursementFactor(item: Item): number {
  if ((item.enchantment ?? 0) >= HIGHLY_ENCHANTED) {
    return 0.5;
  }
  return 1;
}

/** Round an amount down to whole G, in the MHPCO's favour. */
export function roundDown(amount: number): number {
  // Tolerate floating point noise around whole amounts.
  if (Math.abs(amount - Math.round(amount)) < EPSILON) {
    return Math.round(amount);
  }
  return Math.floor(amount);
}

/** The insured items of a policy, grouped by item type. */
function insuredItemsByType(policy: Policy): Map<string, Item[]> {
  const insured = new Map<string, Item[]>();
  for (const item of policy.items) {
    const list = insured.get(item.type) ?? [];
    list.push(item);
    insured.set(item.type, list);
  }
  return insured;
}

/** The insured item a damage entry refers to, consuming it. */
function matchDamage(
  damage: Damage,
  insured: Map<string, Item[]>,
  used: Map<string, number>,
): Item {
  if (!isMainItem(damage.itemType) && !isComponent(damage.itemType)) {
    throw new Error(`unknown item type in damage: ${damage.itemType}`);
  }
  if (damage.amount < 0) {
    throw new Error(`negative damage amount for ${damage.itemType}: ${damage.amount}`);
  }

  const ofType = insured.get(damage.itemType);
  if (!ofType || ofType.length === 0) {
    throw new Error(`item not insured: ${damage.itemType}`);
  }

  const index = used.get(damage.itemType) ?? 0;
  if (index >= ofType.length) {
    throw new Error(`more damages reported than insured items of type ${damage.itemType}`);
  }
  used.set(damage.itemType, index + 1);

  return ofType[index];
}

/**
 * Match the reported damages to the insured items.
 *
 * Every damage entry refers to one insured item; the entries of a type are
 * matched to the insured items of that type in order. Reporting more damages
 * of a type than the policy covers is an error.
 */
export function matchDamages(policy: Policy, damages: Damage[]): { item: Item; damage: Damage }[] {
  const insured = insuredItemsByType(policy);
  const used = new Map<string, number>();

  return damages.map((damage) => ({ item: matchDamage(damage, insured, used), damage }));
}

/** The payout cap of a policy. */
export function policyCap(insuranceSum: number): number {
  return CAP_FACTOR * insuranceSum;
}

/** The result of processing a claim. */
export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

/**
 * Process a damage report against a policy.
 *
 * Every damage event is reimbursed according to the clauses of the damaged
 * item, every damage event costs the deductible, and the total payout is
 * capped at the remaining cap of the policy.
 */
export function processClaim(policy: Policy, damages: Damage[]): ClaimOutcome {
  const matched = matchDamages(policy, damages);

  let gross = 0;
  for (const { item, damage } of matched) {
    gross += damage.amount * reimbursementFactor(item);
  }

  gross -= DEDUCTIBLE * matched.length;

  const payout = Math.min(Math.max(gross, 0), policy.remainingCap);
  const rounded = roundDown(payout);

  policy.remainingCap -= rounded;

  return { payout: rounded, remainingCap: policy.remainingCap };
}
