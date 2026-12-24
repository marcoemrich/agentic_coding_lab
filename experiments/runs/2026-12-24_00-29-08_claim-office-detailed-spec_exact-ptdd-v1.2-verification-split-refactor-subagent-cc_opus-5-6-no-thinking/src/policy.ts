import { sum } from "./amounts.js";
import { insuranceValueOf } from "./item-catalogue.js";
import type { Item } from "./item.js";

const CAP_FACTOR = 2;

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: initialCap(insuredItems) };
}

function initialCap(insuredItems: Item[]): number {
  return CAP_FACTOR * insuranceSum(insuredItems);
}

function insuranceSum(insuredItems: Item[]): number {
  return sum(insuredItems.map((item) => insuranceValueOf(item.type)));
}
