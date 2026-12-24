import { insuranceValue } from "./item-tariff";
import type { Item } from "./scenario";

const CAP_FACTOR = 2;

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValue(item), 0);
}

export function policyCap(items: Item[]): number {
  return CAP_FACTOR * insuranceSum(items);
}
