interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25 };

const PRICE_LIST: Record<string, PriceListEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export function priceListEntry(itemType: string): PriceListEntry {
  if (!Object.hasOwn(PRICE_LIST, itemType)) throw new Error(`Unknown item type: ${itemType}`);
  return PRICE_LIST[itemType];
}
