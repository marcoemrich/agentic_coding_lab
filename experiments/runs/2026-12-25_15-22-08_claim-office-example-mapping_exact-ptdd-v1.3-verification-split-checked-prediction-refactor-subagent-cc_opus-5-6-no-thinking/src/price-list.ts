export interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT_ENTRY: PriceListEntry = { insuranceValue: 250, basePremium: 25 };

const PRICE_LIST = new Map<string, PriceListEntry>([
  ["sword", { insuranceValue: 1000, basePremium: 100 }],
  ["amulet", { insuranceValue: 600, basePremium: 60 }],
  ["staff", { insuranceValue: 800, basePremium: 80 }],
  ["potion", { insuranceValue: 400, basePremium: 40 }],
  ...COMPONENT_TYPES.map((type): [string, PriceListEntry] => [type, COMPONENT_ENTRY]),
]);

export function priceListEntry(itemType: string): PriceListEntry {
  const entry = PRICE_LIST.get(itemType);
  if (!entry) {
    throw new Error(`Unknown item type: ${itemType}`);
  }
  return entry;
}
