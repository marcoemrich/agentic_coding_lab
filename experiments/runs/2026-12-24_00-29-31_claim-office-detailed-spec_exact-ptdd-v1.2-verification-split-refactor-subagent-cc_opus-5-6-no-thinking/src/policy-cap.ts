import { termsFor } from "./item-terms.js";
import type { Item } from "./scenario.js";

const CAP_FACTOR = 2;

function insuranceSum(items: Item[]): number {
  return items.reduce((total, item) => total + termsFor(item.type).insuranceValue, 0);
}

export function policyCap(items: Item[]): number {
  return CAP_FACTOR * insuranceSum(items);
}
