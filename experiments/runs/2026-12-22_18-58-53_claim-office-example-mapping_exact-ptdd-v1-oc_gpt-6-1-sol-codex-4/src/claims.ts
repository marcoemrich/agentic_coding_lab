import { payFromPolicy, type Policy } from "./policies.js";
import type { Item } from "./items.js";

export type Damage = { itemType: string; amount: number };
const deductible = 100;
const highEnchantmentLevel = 8;
const highEnchantmentReimbursement = 0.5;

function reimbursedDamage(item: Item, amount: number): number {
  return (item.enchantment ?? 0) >= highEnchantmentLevel
    ? amount * highEnchantmentReimbursement : amount;
}

function afterDeductible(amount: number): number {
  return Math.max(0, amount - deductible);
}

function coveredDamages(policy: Policy, damages: Damage[]) {
  const available = [...policy.items];
  return damages.map((damage) => {
    const index = available.findIndex((covered) => covered.type === damage.itemType);
    if (index < 0) throw new Error(`Damage item not covered: ${damage.itemType}`);
    const [item] = available.splice(index, 1);
    return { item, amount: damage.amount };
  });
}

function validateDamageAmounts(damages: Damage[]): void {
  if (damages.some((damage) => damage.amount < 0)) {
    throw new Error("Damage amount must not be negative");
  }
}

export function settleClaim(policy: Policy, damages: Damage[]) {
  validateDamageAmounts(damages);
  const requested = coveredDamages(policy, damages).reduce((sum, damage) =>
    sum + afterDeductible(reimbursedDamage(damage.item, damage.amount)), 0);
  return payFromPolicy(policy, Math.floor(requested));
}
