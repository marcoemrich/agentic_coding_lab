export interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: CatalogEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

const CATALOG = {
  sword: { insuranceValue: 1000, basePremium: 100, isComponent: false },
  amulet: { insuranceValue: 600, basePremium: 60, isComponent: false },
  staff: { insuranceValue: 800, basePremium: 80, isComponent: false },
  potion: { insuranceValue: 400, basePremium: 40, isComponent: false },
  rune: COMPONENT,
  moonstone: COMPONENT,
} satisfies Record<string, CatalogEntry>;

export type ItemType = keyof typeof CATALOG;

export function isItemType(value: string): value is ItemType {
  return Object.hasOwn(CATALOG, value);
}

export function catalogEntry(type: ItemType): CatalogEntry {
  return CATALOG[type];
}
