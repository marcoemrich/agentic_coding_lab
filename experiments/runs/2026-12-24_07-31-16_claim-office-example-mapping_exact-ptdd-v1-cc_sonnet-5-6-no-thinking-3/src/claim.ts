import type { Damage, Item } from "./item";
import { payFromCap, type Policy } from "./policy";
import { roundPayout } from "./rounding";

const DEDUCTIBLE = 100;
const REDUCED_FROM_ENCHANTMENT = 8;
const REDUCED_PERCENT = 50;
const PERCENT = 100;

function reimbursementFor(item: Item, amount: number): number {
  const isReduced = (item.enchantment ?? 0) >= REDUCED_FROM_ENCHANTMENT;
  return isReduced ? (amount * REDUCED_PERCENT) / PERCENT : amount;
}

function afterDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}

function matchInsuredItems(items: Item[], damages: Damage[]) {
  const unmatched = [...items];
  return damages.map(({ itemType, amount }) => {
    const index = unmatched.findIndex((item) => item.type === itemType);
    if (index === -1) throw new Error(`Damage not covered by the policy: ${itemType}`);
    const [item] = unmatched.splice(index, 1);
    return { item, amount };
  });
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative) throw new Error(`Damage amount must not be negative: ${negative.amount}`);
}

export function settleClaim(policy: Policy, damages: Damage[]) {
  rejectNegativeAmounts(damages);
  const owed = matchInsuredItems(policy.items, damages).reduce(
    (sum, { item, amount }) => sum + afterDeductible(reimbursementFor(item, amount)),
    0,
  );
  const payout = payFromCap(policy, roundPayout(owed));
  return { payout, remainingCap: policy.remainingCap };
}
