export interface PriceEntry {
  /** Insurance value in G. */
  insuranceValue: number;
  /** Base premium in G. */
  basePremium: number;
  /** Components (runes, moonstones) may be bundled into blocks of three. */
  component: boolean;
}

export const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100, component: false },
  amulet: { insuranceValue: 600, basePremium: 60, component: false },
  staff: { insuranceValue: 800, basePremium: 80, component: false },
  potion: { insuranceValue: 400, basePremium: 40, component: false },
  rune: { insuranceValue: 250, basePremium: 25, component: true },
  moonstone: { insuranceValue: 250, basePremium: 25, component: true },
};

export const priceOf = (type: string): PriceEntry => {
  const entry = PRICE_LIST[type];
  if (!entry) {
    throw new Error(`unknown item type: ${type}`);
  }
  return entry;
};

export const isComponent = (type: string): boolean => priceOf(type).component;
