export interface PriceEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: PriceEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

const PRICE_LIST = new Map<string, PriceEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100, isComponent: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, isComponent: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, isComponent: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, isComponent: false }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function priceOf(type: string): PriceEntry {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
