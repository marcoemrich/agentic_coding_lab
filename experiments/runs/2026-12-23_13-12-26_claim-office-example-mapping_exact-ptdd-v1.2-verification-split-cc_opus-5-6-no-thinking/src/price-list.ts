export type Listing = { insuranceValue: number; basePremium: number };

const PRICE_LIST = new Map<string, Listing>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: { insuranceValue: 250, basePremium: 25 },
    moonstone: { insuranceValue: 250, basePremium: 25 },
  }),
);

export function listingFor(itemType: string): Listing {
  const listing = PRICE_LIST.get(itemType);
  if (listing === undefined) throw new Error(`unknown item type: ${itemType}`);
  return listing;
}
