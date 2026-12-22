import type { Item } from "./item.js";
import { insuranceSum } from "./price-list.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: CAP_FACTOR * insuranceSum(insuredItems) };
}

export interface ClaimSettlement {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_REIMBURSEMENT : 1;
}

interface DamageEvent {
  damage: Damage;
  item: Item;
}

function damagePayout({ damage, item }: DamageEvent): number {
  return damage.amount * reimbursementRate(item) - DEDUCTIBLE;
}

function rejectInvalidAmounts(damages: Damage[]): void {
  const invalid = damages.find((damage) => damage.amount < 0);
  if (invalid) {
    throw new Error(`Damage amount must not be negative: ${invalid.amount}`);
  }
}

function damageEvents(policy: Policy, damages: Damage[]): DamageEvent[] {
  const undamagedItems = [...policy.insuredItems];
  return damages.map((damage) => {
    const index = undamagedItems.findIndex((item) => item.type === damage.itemType);
    if (index < 0) {
      throw new Error(`Damaged item is not insured by the policy: ${damage.itemType}`);
    }
    return { damage, item: undamagedItems.splice(index, 1)[0] };
  });
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimSettlement {
  rejectInvalidAmounts(damages);
  const desiredPayout = damageEvents(policy, damages).reduce((sum, event) => sum + damagePayout(event), 0);
  const payout = Math.min(Math.floor(desiredPayout), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
