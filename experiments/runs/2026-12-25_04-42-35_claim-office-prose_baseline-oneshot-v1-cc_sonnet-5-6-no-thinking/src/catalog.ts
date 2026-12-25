export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface PriceEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

function mainItem(insuranceValue: number, basePremium: number): PriceEntry {
  return { insuranceValue, basePremium, isComponent: false };
}

const COMPONENT: PriceEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

/* eslint-disable no-magic-numbers -- this is the price list itself */
const PRICE_LIST = new Map<string, PriceEntry>([
  ["sword", mainItem(1000, 100)],
  ["amulet", mainItem(600, 60)],
  ["staff", mainItem(800, 80)],
  ["potion", mainItem(400, 40)],
  ["rune", COMPONENT],
  ["moonstone", COMPONENT],
]);
/* eslint-enable no-magic-numbers */

export function priceOf(type: string): PriceEntry {
  const entry = PRICE_LIST.get(type);
  if (!entry) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return entry;
}
