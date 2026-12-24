export interface ItemTerms {
  readonly insuranceValue: number;
  readonly basePremium: number;
  readonly isComponent: boolean;
}

const COMPONENT: ItemTerms = { insuranceValue: 250, basePremium: 25, isComponent: true };

const CATALOG: ReadonlyMap<string, ItemTerms> = new Map([
  ['sword', { insuranceValue: 1000, basePremium: 100, isComponent: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, isComponent: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, isComponent: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, isComponent: false }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function termsFor(type: string): ItemTerms {
  const terms = CATALOG.get(type);
  if (!terms) throw new Error(`unknown item type: ${JSON.stringify(type)}`);
  return terms;
}
