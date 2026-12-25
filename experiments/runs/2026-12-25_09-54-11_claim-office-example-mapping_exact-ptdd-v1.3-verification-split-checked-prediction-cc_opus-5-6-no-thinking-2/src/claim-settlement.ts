import type { Item } from "./item";
import type { Policy } from "./policy";
import { roundPayoutInFavorOfMHPCO } from "./rounding";

const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_LEVEL = 8;
const HALF = 0.5;

export interface Damage {
  itemType: string;
  amount: number;
}

// Dragon material needs no clause of its own: it is reimbursed fully like any other
// material, and the high-enchantment clause takes precedence over it.
const reimbursementShareOf = (item: Item) => ((item.enchantment ?? 0) >= HALF_REIMBURSEMENT_LEVEL ? HALF : 1);

function rejectInvalidDamages(damages: Damage[]): void {
  const invalidDamage = damages.find(({ amount }) => amount < 0);
  if (invalidDamage) throw new Error(`Invalid damage amount: ${invalidDamage.amount}`);
}

// Each insured item can be damaged once per incident; alike items are matched in the order they were insured.
function damagedItemsOn(policy: Policy, damages: Damage[]): Item[] {
  const undamagedItems = [...policy.items];
  return damages.map(({ itemType }) => {
    const index = undamagedItems.findIndex((item) => item.type === itemType);
    if (index < 0) throw new Error(`Item not covered by policy: ${itemType}`);
    return undamagedItems.splice(index, 1)[0];
  });
}

const reimbursementFor = (item: Item, amount: number) => Math.max(0, amount * reimbursementShareOf(item) - DEDUCTIBLE);

export function settleClaim(policy: Policy, damages: Damage[]) {
  rejectInvalidDamages(damages);
  const damagedItems = damagedItemsOn(policy, damages);
  const reimbursement = damages.reduce((sum, { amount }, i) => sum + reimbursementFor(damagedItems[i], amount), 0);
  const payout = roundPayoutInFavorOfMHPCO(Math.min(reimbursement, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
