export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface ListEntry {
  insuranceValue: number;
  basePremium: number;
  component: boolean;
}

const COMPONENT: ListEntry = { insuranceValue: 250, basePremium: 25, component: true };

const PRICE_LIST = new Map<string, ListEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100, component: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, component: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, component: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, component: false }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function lookup(type: string): ListEntry {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
