export interface Price {
  readonly insuranceValue: number;
  readonly basePremium: number;
  /** Special total premium for a building block, offered on components only. */
  readonly blockPremium?: number;
}

const COMPONENT: Price = { insuranceValue: 250, basePremium: 25, blockPremium: 60 };

const PRICE_LIST: ReadonlyMap<string, Price> = new Map<string, Price>([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function priceOf(type: string): Price {
  const price = PRICE_LIST.get(type);
  if (!price) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return price;
}
