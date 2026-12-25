import type { Item } from "./item.js";
import { COMPONENT_ENTRY, COMPONENT_TYPES, priceListEntry } from "./price-list.js";

const BUILDING_BLOCK_SIZE = 3;
const BUILDING_BLOCK_BASE_PREMIUM = 60;

export function itemBasePremium(item: Item): number {
  return priceListEntry(item.type).basePremium;
}

function buildingBlockDiscount(alikeComponentCount: number): number {
  return alikeComponentCount === BUILDING_BLOCK_SIZE
    ? BUILDING_BLOCK_SIZE * COMPONENT_ENTRY.basePremium - BUILDING_BLOCK_BASE_PREMIUM
    : 0;
}

function alikeComponentCounts(items: Item[]): number[] {
  return COMPONENT_TYPES.map(
    (componentType) => items.filter((item) => item.type === componentType).length,
  );
}

export function policyBasePremium(items: Item[]): number {
  const listPremium = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  const blockDiscount = alikeComponentCounts(items).reduce(
    (sum, alikeComponentCount) => sum + buildingBlockDiscount(alikeComponentCount),
    0,
  );
  return listPremium - blockDiscount;
}
