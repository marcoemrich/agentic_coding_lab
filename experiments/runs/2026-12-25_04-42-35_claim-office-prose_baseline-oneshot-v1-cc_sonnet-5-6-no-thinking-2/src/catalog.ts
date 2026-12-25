export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Tariff {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const SWORD = { insuranceValue: 1000, basePremium: 100, isComponent: false };
const AMULET = { insuranceValue: 600, basePremium: 60, isComponent: false };
const STAFF = { insuranceValue: 800, basePremium: 80, isComponent: false };
const POTION = { insuranceValue: 400, basePremium: 40, isComponent: false };
const COMPONENT = { insuranceValue: 250, basePremium: 25, isComponent: true };

const PRICE_LIST = new Map<string, Tariff>([
  ['sword', SWORD],
  ['amulet', AMULET],
  ['staff', STAFF],
  ['potion', POTION],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function tariffFor(type: string): Tariff {
  const tariff = PRICE_LIST.get(type);
  if (!tariff) throw new Error(`Unknown item type: ${type}`);
  return tariff;
}
