export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface ListPrice {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT_PRICE: ListPrice = { insuranceValue: 250, basePremium: 25 };
const PRICE_LIST = new Map<string, ListPrice>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT_PRICE,
    moonstone: COMPONENT_PRICE,
  }),
);

export function listPrice(type: string): ListPrice {
  const price = PRICE_LIST.get(type);
  if (price === undefined) throw new Error(`Unknown item type: ${type}`);
  return price;
}
