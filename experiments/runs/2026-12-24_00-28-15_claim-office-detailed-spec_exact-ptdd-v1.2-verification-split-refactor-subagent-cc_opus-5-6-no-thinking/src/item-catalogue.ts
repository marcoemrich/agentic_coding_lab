interface ItemTerms {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: ItemTerms = { insuranceValue: 250, basePremium: 25, isComponent: true };

const ITEM_CATALOGUE = new Map<string, ItemTerms>(Object.entries({
  sword: { insuranceValue: 1000, basePremium: 100, isComponent: false },
  amulet: { insuranceValue: 600, basePremium: 60, isComponent: false },
  staff: { insuranceValue: 800, basePremium: 80, isComponent: false },
  potion: { insuranceValue: 400, basePremium: 40, isComponent: false },
  rune: COMPONENT,
  moonstone: COMPONENT,
}));

export function itemTerms(type: string): ItemTerms {
  const terms = ITEM_CATALOGUE.get(type);
  if (!terms) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return terms;
}
