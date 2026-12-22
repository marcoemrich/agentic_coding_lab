export interface PriceEntry {
  insuredValue: number;
  basePremium: number;
}

export const MAIN_ITEMS: Record<string, PriceEntry> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
};

export const COMPONENT: PriceEntry = { insuredValue: 250, basePremium: 25 };
export const COMPONENT_BLOCK_SIZE = 3;
export const COMPONENT_BLOCK_PREMIUM = 60;

export const COMPONENT_TYPES = new Set(['rune', 'moonstone']);

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

export function priceOf(type: string): PriceEntry {
  if (isComponent(type)) return COMPONENT;
  const entry = MAIN_ITEMS[type];
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
