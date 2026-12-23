import type { Item } from "./item.js";
import { listingFor } from "./price-list.js";

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HALF_REIMBURSEMENT_LEVEL = 8;
const HALF_REIMBURSEMENT = 0.5;

export type Damage = { itemType: string; amount: number };
export type Policy = { items: Item[]; remainingCap: number };
export type Settlement = { payout: number; remainingCap: number };

function policyCap(insuredItems: Item[]): number {
  const insuranceSum = insuredItems.reduce(
    (sum, { type }) => sum + listingFor(type).insuranceValue,
    0,
  );
  return CAP_FACTOR * insuranceSum;
}

// Dragon material needs no clause of its own: it promises full reimbursement,
// which is the default, and the high-enchantment clause takes precedence over it.
function reimbursedShare(item: Item): number {
  return (item.enchantment ?? 0) >= HALF_REIMBURSEMENT_LEVEL ? HALF_REIMBURSEMENT : 1;
}

type DamagedItem = { item: Item; amount: number };

function reimbursementFor({ item, amount }: DamagedItem): number {
  return Math.max(0, amount * reimbursedShare(item) - DEDUCTIBLE);
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const invalid = damages.find(({ amount }) => amount < 0);
  if (invalid) throw new Error(`damage amount must not be negative: ${invalid.amount}`);
}

// The nth damage of a type refers to the nth insured item of that type.
function matchDamages(insuredItems: Item[], damages: Damage[]): DamagedItem[] {
  const undamagedItems = [...insuredItems];
  return damages.map(({ itemType, amount }) => {
    const position = undamagedItems.findIndex(({ type }) => type === itemType);
    if (position < 0) throw new Error(`damaged item is not insured: ${itemType}`);
    const [item] = undamagedItems.splice(position, 1);
    return { item, amount };
  });
}

export function openPolicy(items: Item[]): Policy {
  return { items, remainingCap: policyCap(items) };
}

export function settleClaim(policy: Policy, damages: Damage[]): Settlement {
  rejectNegativeAmounts(damages);
  const reimbursement = matchDamages(policy.items, damages).reduce(
    (sum, damagedItem) => sum + reimbursementFor(damagedItem),
    0,
  );
  const payout = Math.min(Math.floor(reimbursement), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
