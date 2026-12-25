import type { Item } from "./item";
import { PRICE_LIST } from "./price-list";

const CAP_FACTOR = 2;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const insuranceSumOf = (items: Item[]) => items.reduce((sum, item) => sum + PRICE_LIST[item.type].insuranceValue, 0);

export const issuePolicy = (items: Item[]): Policy => ({ items, remainingCap: insuranceSumOf(items) * CAP_FACTOR });
