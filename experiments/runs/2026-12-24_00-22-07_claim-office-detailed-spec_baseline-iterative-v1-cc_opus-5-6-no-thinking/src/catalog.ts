export type ItemType = "sword" | "amulet" | "staff" | "potion" | "rune" | "moonstone";

interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: CatalogEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

export const CATALOG: Readonly<Record<ItemType, CatalogEntry>> = {
  sword: { insuranceValue: 1000, basePremium: 100, isComponent: false },
  amulet: { insuranceValue: 600, basePremium: 60, isComponent: false },
  staff: { insuranceValue: 800, basePremium: 80, isComponent: false },
  potion: { insuranceValue: 400, basePremium: 40, isComponent: false },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export const isItemType = (value: string): value is ItemType => Object.hasOwn(CATALOG, value);
