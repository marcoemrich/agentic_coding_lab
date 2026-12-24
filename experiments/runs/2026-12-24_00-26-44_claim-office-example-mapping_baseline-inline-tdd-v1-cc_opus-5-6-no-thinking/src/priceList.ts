export interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
  /** Total premium for a building block of exactly BLOCK_SIZE alike components. */
  blockPremium?: number;
}

export const BLOCK_SIZE = 3;

const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25, blockPremium: 60 };

const PRICE_LIST = new Map<string, PriceListEntry>([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function priceOf(type: string): PriceListEntry {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
