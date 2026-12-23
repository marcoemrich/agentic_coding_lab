interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25 };
export const COMPONENT_TYPES = ["rune", "moonstone"];
const PRICE_LIST: Record<string, PriceListEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  ...Object.fromEntries(COMPONENT_TYPES.map((type) => [type, COMPONENT])),
};

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + priceListEntry(item).insuranceValue, 0);
}

export function itemBasePremium(item: Item): number {
  return priceListEntry(item).basePremium;
}

function priceListEntry(item: Item): PriceListEntry {
  if (!Object.hasOwn(PRICE_LIST, item.type)) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return PRICE_LIST[item.type];
}
