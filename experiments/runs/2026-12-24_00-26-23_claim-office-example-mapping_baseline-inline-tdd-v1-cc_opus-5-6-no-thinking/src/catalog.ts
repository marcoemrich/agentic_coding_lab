export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const CATALOG = new Map<string, CatalogEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100, isComponent: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, isComponent: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, isComponent: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, isComponent: false }],
  ['rune', { insuranceValue: 250, basePremium: 25, isComponent: true }],
  ['moonstone', { insuranceValue: 250, basePremium: 25, isComponent: true }],
]);

export function lookUp(type: string): CatalogEntry {
  const entry = CATALOG.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
