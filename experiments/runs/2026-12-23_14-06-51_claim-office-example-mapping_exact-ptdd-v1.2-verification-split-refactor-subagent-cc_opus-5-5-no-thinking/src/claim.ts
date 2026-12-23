import { insuranceValue, type ItemInput } from "./catalogue.js";
import { roundPayoutInMhpcoFavor } from "./mhpco-rounding.js";

export type DamageInput = { itemType: string; amount: number };
export type Policy = { items: ItemInput[]; remainingCap: number };

const CAP_MULTIPLE_OF_INSURANCE_SUM = 2;
const DEDUCTIBLE_PER_DAMAGE = 100;
const HIGH_ENCHANTMENT_CLAUSE_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_SHARE = 0.5;

const insuranceSum = (items: ItemInput[]): number =>
  items.reduce((sum, item) => sum + insuranceValue(item), 0);

export function openPolicy(items: ItemInput[]): Policy {
  return { items, remainingCap: CAP_MULTIPLE_OF_INSURANCE_SUM * insuranceSum(items) };
}

const reimbursementShare = (item: ItemInput): number =>
  (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAUSE_LEVEL ? HIGH_ENCHANTMENT_REIMBURSEMENT_SHARE : 1;

/** Each damage event is reimbursed per the item's clauses, less the per-damage deductible. */
const damagePayout = (damage: DamageInput, item: ItemInput): number =>
  damage.amount * reimbursementShare(item) - DEDUCTIBLE_PER_DAMAGE;

type CoveredDamage = { damage: DamageInput; item: ItemInput };

/** A damage amount below zero makes the whole claim inadmissible. */
function assertAdmissibleAmount(damage: DamageInput): void {
  if (damage.amount < 0) throw new Error(`Damage amount must not be negative: ${damage.amount}`);
}

/** Each damage entry refers to a separate insured item of the same type; the whole claim is rejected otherwise. */
function coveredDamages(policy: Policy, damages: DamageInput[]): CoveredDamage[] {
  const uncovered = [...policy.items];
  return damages.map((damage) => {
    assertAdmissibleAmount(damage);
    const index = uncovered.findIndex((insured) => insured.type === damage.itemType);
    if (index < 0) throw new Error(`Damaged item is not insured by the policy: ${damage.itemType}`);
    return { damage, item: uncovered.splice(index, 1)[0] };
  });
}

/** The payout the policy's clauses would grant before the cap is applied, rounded in MHPCO's favor. */
function desiredPayout(policy: Policy, damages: DamageInput[]): number {
  const payouts = coveredDamages(policy, damages).map(({ damage, item }) => damagePayout(damage, item));
  return roundPayoutInMhpcoFavor(payouts.reduce((sum, payout) => sum + payout, 0));
}

/** The desired payout is reduced to the policy's remaining cap, which each payout consumes. */
export function processClaim(policy: Policy, damages: DamageInput[]): number {
  const payout = Math.min(desiredPayout(policy, damages), policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
