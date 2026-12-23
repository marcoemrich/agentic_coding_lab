interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent?: true;
}

const COMPONENT: CatalogEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };
const ITEM_CATALOG: Record<string, CatalogEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export function basePremiumOf(itemType: string): number {
  return catalogEntry(itemType).basePremium;
}

export function isComponent(itemType: string): boolean {
  return catalogEntry(itemType).isComponent === true;
}

export function insuranceValueOf(itemType: string): number {
  return catalogEntry(itemType).insuranceValue;
}

function catalogEntry(itemType: string): CatalogEntry {
  const entry = ITEM_CATALOG[itemType];
  if (entry === undefined) {
    throw new Error(`Unknown item type: ${itemType}`);
  }
  return entry;
}
