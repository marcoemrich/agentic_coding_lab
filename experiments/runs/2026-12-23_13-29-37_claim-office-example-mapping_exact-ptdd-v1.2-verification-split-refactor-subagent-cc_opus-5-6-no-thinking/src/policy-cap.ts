import type { Item } from "./item.js";
import { insuranceSum } from "./insurance-sum.js";

const CAP_FACTOR = 2;

export function policyCap(items: Item[]): number {
  return CAP_FACTOR * insuranceSum(items);
}
