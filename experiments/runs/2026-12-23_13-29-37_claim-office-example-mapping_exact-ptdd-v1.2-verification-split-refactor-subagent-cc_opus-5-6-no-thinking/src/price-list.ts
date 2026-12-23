import type { Item } from "./item.js";

interface ListPrice {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT_PRICE: ListPrice = { insuranceValue: 250, basePremium: 25 };

const PRICE_LIST: Record<string, ListPrice> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  ...Object.fromEntries(COMPONENT_TYPES.map((type) => [type, COMPONENT_PRICE])),
};

export function listPriceOf(item: Item): ListPrice {
  if (!isOnPriceList(item.type)) {
    throw new Error(`unknown item type: ${item.type}`);
  }
  return PRICE_LIST[item.type];
}

function isOnPriceList(itemType: string): boolean {
  return Object.hasOwn(PRICE_LIST, itemType);
}
