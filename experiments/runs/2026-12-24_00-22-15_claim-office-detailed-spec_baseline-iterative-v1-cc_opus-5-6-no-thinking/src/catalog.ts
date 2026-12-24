export type ItemType = "sword" | "amulet" | "staff" | "potion" | "rune" | "moonstone";

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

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

export function isItemType(value: string): value is ItemType {
  return Object.hasOwn(CATALOG, value);
}
