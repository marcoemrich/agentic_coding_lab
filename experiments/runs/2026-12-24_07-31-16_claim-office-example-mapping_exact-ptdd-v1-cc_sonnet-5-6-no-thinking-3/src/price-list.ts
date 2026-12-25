interface Listing {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: Listing = { insuranceValue: 250, basePremium: 25 };
const PRICE_LIST = new Map<string, Listing>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT,
    moonstone: COMPONENT,
  }),
);
const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function listingOf(type: string): Listing {
  const listing = PRICE_LIST.get(type);
  if (listing === undefined) throw new Error(`Unknown item type: ${type}`);
  return listing;
}

export function basePremiumOf(type: string): number {
  return listingOf(type).basePremium;
}

export function insuranceValueOf(type: string): number {
  return listingOf(type).insuranceValue;
}

function blockDiscount(types: string[], component: string): number {
  const isBlock = types.filter((type) => type === component).length === BLOCK_SIZE;
  return isBlock ? BLOCK_SIZE * basePremiumOf(component) - BLOCK_PREMIUM : 0;
}

export function basePremiumOfItems(types: string[]): number {
  const listed = types.reduce((sum, type) => sum + basePremiumOf(type), 0);
  return COMPONENT_TYPES.reduce((premium, component) => premium - blockDiscount(types, component), listed);
}
