import type { Item } from "./item.js";
import { listPriceOf } from "./price-list.js";

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + listPriceOf(item).insuranceValue, 0);
}
