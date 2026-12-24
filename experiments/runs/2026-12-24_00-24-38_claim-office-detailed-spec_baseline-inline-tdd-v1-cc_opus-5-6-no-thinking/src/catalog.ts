export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent?: boolean;
}

const COMPONENT: CatalogEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

const CATALOG = new Map<string, CatalogEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function catalogEntry(type: string): CatalogEntry {
  const entry = CATALOG.get(type);
  if (!entry) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return entry;
}

export function countByType(types: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const type of types) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return counts;
}
