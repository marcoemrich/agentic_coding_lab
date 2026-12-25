interface Listing {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: Listing = { insuranceValue: 250, basePremium: 25 };

const PRICE_LIST: Record<string, Listing> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export function listingOf(type: string): Listing {
  if (!Object.hasOwn(PRICE_LIST, type)) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return PRICE_LIST[type];
}

export function isComponent(type: string): boolean {
  return listingOf(type) === COMPONENT;
}
