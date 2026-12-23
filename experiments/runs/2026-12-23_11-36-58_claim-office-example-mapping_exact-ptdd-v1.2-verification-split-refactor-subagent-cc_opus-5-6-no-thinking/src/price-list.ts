interface Listing {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];
const COMPONENT_LISTING: Listing = { insuranceValue: 250, basePremium: 25 };

const MAIN_ITEM_LISTINGS: Record<string, Listing> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

const PRICE_LIST = new Map<string, Listing>([
  ...Object.entries(MAIN_ITEM_LISTINGS),
  ...COMPONENT_TYPES.map((type): [string, Listing] => [type, COMPONENT_LISTING]),
]);

export function isComponent(itemType: string): boolean {
  return COMPONENT_TYPES.includes(itemType);
}

function listingFor(itemType: string): Listing {
  const listing = PRICE_LIST.get(itemType);
  if (listing === undefined) {
    throw new Error(`Unknown item type: ${itemType}`);
  }
  return listing;
}

export function listedBasePremium(itemType: string): number {
  return listingFor(itemType).basePremium;
}

export function listedInsuranceValue(itemType: string): number {
  return listingFor(itemType).insuranceValue;
}
