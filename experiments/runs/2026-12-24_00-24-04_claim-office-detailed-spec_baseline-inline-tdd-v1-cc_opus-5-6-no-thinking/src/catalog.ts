export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: CatalogEntry = { insuranceValue: 250, basePremium: 25 };

export const COMPONENT_TYPES = ['rune', 'moonstone'];

const CATALOG = new Map<string, CatalogEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function lookUp(type: string): CatalogEntry {
  const entry = CATALOG.get(type);
  if (!entry) {
    throw new Error(`unknown item type: ${type}`);
  }
  return entry;
}
