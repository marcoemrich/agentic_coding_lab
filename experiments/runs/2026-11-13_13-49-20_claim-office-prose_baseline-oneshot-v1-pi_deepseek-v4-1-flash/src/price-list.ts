export interface PriceEntry {
  readonly insuranceValue: number;
  readonly basePremium: number;
}

const MAIN_ITEMS: ReadonlyMap<string, PriceEntry> = new Map([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
]);

// Runes and moonstones are only examples of components in the price list, so
// everything that is not a main item is priced as a component.
export const COMPONENT: PriceEntry = { insuranceValue: 250, basePremium: 25 };

// A building block is offered for exactly three alike components.
export const COMPONENT_BLOCK = { size: 3, basePremium: 60 } as const;

export function isComponent(type: string): boolean {
  return !MAIN_ITEMS.has(type);
}

export function priceOf(type: string): PriceEntry {
  return MAIN_ITEMS.get(type) ?? COMPONENT;
}
