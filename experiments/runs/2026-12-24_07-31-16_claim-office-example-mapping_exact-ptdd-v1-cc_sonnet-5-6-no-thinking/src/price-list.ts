export interface ListEntry {
  insuranceValue: number;
  basePremium: number;
  isComponent?: boolean;
}

const COMPONENT: ListEntry = { insuranceValue: 250, basePremium: 25, isComponent: true };

const PRICE_LIST: Record<string, ListEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export function listEntry(type: string): ListEntry {
  if (!Object.hasOwn(PRICE_LIST, type)) throw new Error(`unknown item type: ${type}`);
  return PRICE_LIST[type];
}
