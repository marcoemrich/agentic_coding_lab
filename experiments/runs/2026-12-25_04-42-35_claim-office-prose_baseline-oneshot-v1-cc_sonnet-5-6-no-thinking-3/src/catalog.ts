export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface CatalogEntry {
  insuranceValue: number;
  basePremium: number;
  component: boolean;
}

const main = (insuranceValue: number, basePremium: number): CatalogEntry => ({
  insuranceValue,
  basePremium,
  component: false,
});

const component: CatalogEntry = { insuranceValue: 250, basePremium: 25, component: true };

/* eslint-disable no-magic-numbers -- this is the MHPCO price list */
const PRICE_LIST = new Map<string, CatalogEntry>([
  ['sword', main(1000, 100)],
  ['amulet', main(600, 60)],
  ['staff', main(800, 80)],
  ['potion', main(400, 40)],
  ['rune', component],
  ['moonstone', component],
]);
/* eslint-enable no-magic-numbers */

export function lookup(type: string): CatalogEntry {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`unknown item type: ${type}`);
  return entry;
}
