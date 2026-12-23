export interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25 };

const PRICE_LIST = new Map<string, PriceListEntry>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT,
    moonstone: COMPONENT,
  }),
);

export function priceListEntry(type: string): PriceListEntry {
  const entry = PRICE_LIST.get(type);
  if (entry === undefined) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return entry;
}
