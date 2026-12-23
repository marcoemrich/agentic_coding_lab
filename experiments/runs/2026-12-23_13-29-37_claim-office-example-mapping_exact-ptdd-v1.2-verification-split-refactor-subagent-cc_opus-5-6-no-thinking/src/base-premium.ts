import type { Item } from "./item.js";
import { COMPONENT_PRICE, COMPONENT_TYPES, listPriceOf } from "./price-list.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  const listPremium = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  const blockDiscounts = COMPONENT_TYPES.reduce((sum, type) => sum + blockDiscount(items, type), 0);
  return listPremium - blockDiscounts;
}

export function itemBasePremium(item: Item): number {
  return listPriceOf(item).basePremium;
}

function blockDiscount(items: Item[], componentType: string): number {
  const alikeCount = items.filter((item) => item.type === componentType).length;
  return formsBuildingBlock(alikeCount) ? BLOCK_SIZE * COMPONENT_PRICE.basePremium - BLOCK_BASE_PREMIUM : 0;
}

function formsBuildingBlock(alikeComponentCount: number): boolean {
  return alikeComponentCount === BLOCK_SIZE;
}
