import { COMPONENT_TYPES, itemBasePremium, type Item } from "./price-list.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  const listPremium = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  return listPremium - totalBlockDiscount(items);
}

function totalBlockDiscount(items: Item[]): number {
  return COMPONENT_TYPES.filter((type) => formsBuildingBlock(items, type)).reduce(
    (sum, type) => sum + blockDiscount(type),
    0,
  );
}

/** A block requires exactly BLOCK_SIZE alike components; larger groups get no block. */
function formsBuildingBlock(items: Item[], componentType: string): boolean {
  return items.filter((item) => item.type === componentType).length === BLOCK_SIZE;
}

function blockDiscount(componentType: string): number {
  return BLOCK_SIZE * itemBasePremium({ type: componentType }) - BLOCK_BASE_PREMIUM;
}
