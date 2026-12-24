interface CatalogueEntry {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];

const COMPONENT: CatalogueEntry = { insuranceValue: 250, basePremium: 25 };
const MAIN_ITEMS: Record<string, CatalogueEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.includes(type);
}

export function basePremiumOf(type: string): number {
  return catalogueEntryOf(type).basePremium;
}

export function insuranceValueOf(type: string): number {
  return catalogueEntryOf(type).insuranceValue;
}

function catalogueEntryOf(type: string): CatalogueEntry {
  if (isComponent(type)) return COMPONENT;
  if (!Object.hasOwn(MAIN_ITEMS, type)) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return MAIN_ITEMS[type];
}
