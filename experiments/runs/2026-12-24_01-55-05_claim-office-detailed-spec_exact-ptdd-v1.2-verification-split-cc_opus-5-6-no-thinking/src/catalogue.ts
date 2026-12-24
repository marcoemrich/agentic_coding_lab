export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface ItemTerms {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const ITEM_TERMS = new Map<string, ItemTerms>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100, isComponent: false },
    amulet: { insuranceValue: 600, basePremium: 60, isComponent: false },
    staff: { insuranceValue: 800, basePremium: 80, isComponent: false },
    potion: { insuranceValue: 400, basePremium: 40, isComponent: false },
    rune: { insuranceValue: 250, basePremium: 25, isComponent: true },
    moonstone: { insuranceValue: 250, basePremium: 25, isComponent: true },
  }),
);

export function termsOf(type: string): ItemTerms {
  const terms = ITEM_TERMS.get(type);
  if (terms === undefined) throw new Error(`Unknown item type: ${type}`);
  return terms;
}
