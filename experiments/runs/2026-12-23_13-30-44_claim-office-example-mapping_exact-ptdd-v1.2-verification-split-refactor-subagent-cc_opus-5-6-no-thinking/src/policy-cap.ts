import type { Item } from "./item.js";
import { itemInsuranceValue } from "./price-list.js";

const CAP_FACTOR = 2;

export function policyCap(items: Item[]): number {
  return CAP_FACTOR * insuranceSum(items);
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemInsuranceValue(item), 0);
}
