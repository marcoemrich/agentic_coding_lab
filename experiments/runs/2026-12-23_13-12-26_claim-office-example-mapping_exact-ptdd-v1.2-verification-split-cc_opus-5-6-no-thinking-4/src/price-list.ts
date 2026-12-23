interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25 };
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

const priceList = new Map<string, PriceListEntry>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT,
    moonstone: COMPONENT,
  }),
);

function entryFor(itemType: string): PriceListEntry {
  const entry = priceList.get(itemType);
  if (entry === undefined) throw new Error(`Unknown item type: ${itemType}`);
  return entry;
}

export function basePremiumForAlike(itemType: string, count: number): number {
  const entry = entryFor(itemType);
  if (entry === COMPONENT && count === BLOCK_SIZE) return BLOCK_BASE_PREMIUM;
  return count * entry.basePremium;
}

export function insuranceValueOf(itemType: string): number {
  return entryFor(itemType).insuranceValue;
}
