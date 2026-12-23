import type { Item } from "./item.js";
import { listedInsuranceValue } from "./price-list.js";

const CAP_FACTOR = 2;

function insuranceSum(insuredItems: Item[]): number {
  return insuredItems.reduce((sum, item) => sum + listedInsuranceValue(item.type), 0);
}

export function policyCap(insuredItems: Item[]): number {
  return CAP_FACTOR * insuranceSum(insuredItems);
}
