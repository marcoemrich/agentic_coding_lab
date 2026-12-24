import { itemTerms } from "./item-catalogue";
import type { Item } from "./scenario";

const BUILDING_BLOCK_SIZE = 3;
const BUILDING_BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  const quotedTypes = [...new Set(items.map((item) => item.type))];
  return quotedTypes.reduce((sum, type) => sum + alikeItemsBasePremium(type, countOfType(items, type)), 0);
}

function alikeItemsBasePremium(type: string, count: number): number {
  return formsBuildingBlock(type, count) ? BUILDING_BLOCK_BASE_PREMIUM : count * itemTerms(type).basePremium;
}

function formsBuildingBlock(type: string, count: number): boolean {
  return itemTerms(type).isComponent && count === BUILDING_BLOCK_SIZE;
}

function countOfType(items: Item[], type: string): number {
  return items.filter((item) => item.type === type).length;
}
