import type { Item } from "./item.js";

export interface PriceListEntry {
  basePremium: number;
  insuranceValue: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT: PriceListEntry = { basePremium: 25, insuranceValue: 250 };

const PRICE_LIST: Record<string, PriceListEntry> = {
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  ...Object.fromEntries(COMPONENT_TYPES.map((type) => [type, COMPONENT])),
};

export function priceListEntry(item: Item): PriceListEntry {
  if (!Object.hasOwn(PRICE_LIST, item.type)) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return PRICE_LIST[item.type];
}
