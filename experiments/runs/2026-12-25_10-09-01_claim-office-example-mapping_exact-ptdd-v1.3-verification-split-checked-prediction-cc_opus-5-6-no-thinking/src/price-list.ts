export interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_PRICE: PriceListEntry = { insuranceValue: 250, basePremium: 25 };
export const COMPONENT_TYPES = ["rune", "moonstone"];

const PRICE_LIST = new Map<string, PriceListEntry>([
  ["sword", { insuranceValue: 1000, basePremium: 100 }],
  ["amulet", { insuranceValue: 600, basePremium: 60 }],
  ["staff", { insuranceValue: 800, basePremium: 80 }],
  ["potion", { insuranceValue: 400, basePremium: 40 }],
  ["rune", COMPONENT_PRICE],
  ["moonstone", COMPONENT_PRICE],
]);

export function priceOf(itemType: string): PriceListEntry {
  const price = PRICE_LIST.get(itemType);
  if (!price) {
    throw new Error(`unknown item type: ${itemType}`);
  }
  return price;
}
