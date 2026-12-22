import type { Item } from "./premium.js";

const INSURANCE_VALUES: Record<string, number> = { sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250 };
const CAP_MULTIPLIER = 2;

export type Policy = { items: Item[]; remainingCap: number };

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}

function totalPayoutCap(insuranceSum: number): number {
  return insuranceSum * CAP_MULTIPLIER;
}

export function createPolicy(items: Item[]): Policy {
  return { items, remainingCap: totalPayoutCap(insuranceSum(items)) };
}
