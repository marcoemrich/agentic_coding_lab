import type { Item } from "./item.js";
import { insuranceValueOf } from "./price-list.js";

const CAP_FACTOR = 2;

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function openPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: capOf(insuredItems) };
}

function capOf(insuredItems: Item[]): number {
  const insuranceSum = insuredItems.reduce((sum, item) => sum + insuranceValueOf(item.type), 0);
  return CAP_FACTOR * insuranceSum;
}
