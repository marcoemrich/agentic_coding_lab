export interface Item {
  readonly type: string;
  readonly material: string;
  readonly enchantment: number;
  readonly cursed: boolean;
}

export interface PriceListEntry {
  /** Insurance value in G. */
  readonly insuranceValue: number;
  /** Base premium in G. */
  readonly basePremium: number;
}

/** The MHPCO price list for main items. */
const MAIN_ITEM_PRICES: ReadonlyMap<string, PriceListEntry> = new Map([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
]);

/**
 * Components (runes, moonstones, ...) all share one price. The price list
 * names runes and moonstones only as examples, so every item that is not a
 * main item is insured as a component.
 */
export const COMPONENT_PRICE: PriceListEntry = { insuranceValue: 250, basePremium: 25 };

/** Item types are compared regardless of case and surrounding whitespace. */
export function normalizeType(type: string): string {
  return type.trim().toLowerCase();
}

export function isComponent(item: Item): boolean {
  return !MAIN_ITEM_PRICES.has(normalizeType(item.type));
}

export function priceOf(item: Item): PriceListEntry {
  return MAIN_ITEM_PRICES.get(normalizeType(item.type)) ?? COMPONENT_PRICE;
}

/** The insurance sum of a policy: the insurance values of all its items. */
export function insuranceSum(items: readonly Item[]): number {
  return items.reduce((sum, item) => sum + priceOf(item).insuranceValue, 0);
}
