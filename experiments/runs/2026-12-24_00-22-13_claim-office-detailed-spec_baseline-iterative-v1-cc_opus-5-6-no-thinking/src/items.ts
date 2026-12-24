export type ItemType = 'sword' | 'amulet' | 'staff' | 'potion' | 'rune' | 'moonstone';

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface CatalogueEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: CatalogueEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

export const CATALOGUE: Readonly<Record<ItemType, CatalogueEntry>> = {
  sword: { insuranceValue: 1000, basePremium: 100, isComponent: false },
  amulet: { insuranceValue: 600, basePremium: 60, isComponent: false },
  staff: { insuranceValue: 800, basePremium: 80, isComponent: false },
  potion: { insuranceValue: 400, basePremium: 40, isComponent: false },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export const isItemType = (type: string): type is ItemType => Object.hasOwn(CATALOGUE, type);

export const hasEnchantmentOfAtLeast = (item: Item, level: number): boolean =>
  item.enchantment !== undefined && item.enchantment >= level;
