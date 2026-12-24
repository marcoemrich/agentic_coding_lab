export interface ItemTerms {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT_TERMS: ItemTerms = { insuranceValue: 250, basePremium: 25 };

const MAIN_ITEMS: [string, ItemTerms][] = [
  ["sword", { insuranceValue: 1000, basePremium: 100 }],
  ["amulet", { insuranceValue: 600, basePremium: 60 }],
  ["staff", { insuranceValue: 800, basePremium: 80 }],
  ["potion", { insuranceValue: 400, basePremium: 40 }],
];

export const COMPONENT_TYPES = ["rune", "moonstone"];

const TERMS_BY_TYPE = new Map<string, ItemTerms>([
  ...MAIN_ITEMS,
  ...COMPONENT_TYPES.map((type): [string, ItemTerms] => [type, COMPONENT_TERMS]),
]);

export function termsFor(itemType: string): ItemTerms {
  const terms = TERMS_BY_TYPE.get(itemType);
  if (!terms) {
    throw new Error(`unknown item type "${itemType}"`);
  }
  return terms;
}
