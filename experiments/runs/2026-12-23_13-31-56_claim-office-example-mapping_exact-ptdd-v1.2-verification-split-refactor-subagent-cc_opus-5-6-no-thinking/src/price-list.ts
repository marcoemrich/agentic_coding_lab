interface PricedItem {
  type: string;
}

interface Price {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT_PRICE: Price = { insuranceValue: 250, basePremium: 25 };
const COMPONENT_TYPES = ["rune", "moonstone"];
const BUILDING_BLOCK_SIZE = 3;
const BUILDING_BLOCK_PREMIUM = 60;
const PRICE_LIST: Record<string, Price> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  ...Object.fromEntries(COMPONENT_TYPES.map((type) => [type, COMPONENT_PRICE])),
};

export function insuranceSum(items: PricedItem[]): number {
  return items.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
}

export function policyBasePremium(items: PricedItem[]): number {
  return listPremium(items) - buildingBlockDiscount(items);
}

export function listPremium(items: PricedItem[]): number {
  return items.reduce((sum, item) => sum + priceOf(item.type).basePremium, 0);
}

function priceOf(type: string): Price {
  if (!Object.hasOwn(PRICE_LIST, type)) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return PRICE_LIST[type];
}

function buildingBlockDiscount(items: PricedItem[]): number {
  const blocks = COMPONENT_TYPES.filter((type) => formsBuildingBlock(items, type));
  return blocks.length * (BUILDING_BLOCK_SIZE * COMPONENT_PRICE.basePremium - BUILDING_BLOCK_PREMIUM);
}

function formsBuildingBlock(items: PricedItem[], componentType: string): boolean {
  const alikeComponents = items.filter((item) => item.type === componentType);
  return alikeComponents.length === BUILDING_BLOCK_SIZE;
}
