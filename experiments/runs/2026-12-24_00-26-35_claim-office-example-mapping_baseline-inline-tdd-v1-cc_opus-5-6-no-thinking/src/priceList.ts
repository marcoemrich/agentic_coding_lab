export interface Price {
  readonly insuranceValue: number;
  readonly basePremium: number;
  readonly isComponent: boolean;
}

const COMPONENT: Price = { insuranceValue: 250, basePremium: 25, isComponent: true };

const PRICE_LIST: ReadonlyMap<string, Price> = new Map<string, Price>([
  ['sword', { insuranceValue: 1000, basePremium: 100, isComponent: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, isComponent: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, isComponent: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, isComponent: false }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function priceOf(type: string): Price {
  const price = PRICE_LIST.get(type);
  if (!price) throw new Error(`Unknown item type: ${type}`);
  return price;
}
