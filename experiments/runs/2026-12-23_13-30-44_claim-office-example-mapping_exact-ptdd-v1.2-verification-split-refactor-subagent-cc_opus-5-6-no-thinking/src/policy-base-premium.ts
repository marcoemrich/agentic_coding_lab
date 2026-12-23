import type { Item } from "./item.js";
import { COMPONENT, COMPONENT_TYPES, itemBasePremium } from "./price-list.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  const listPremium = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  return listPremium - blockSaving(items);
}

function blockSaving(items: Item[]): number {
  const blocks = COMPONENT_TYPES.filter((type) => formsBlock(items, type)).length;
  return blocks * (BLOCK_SIZE * COMPONENT.basePremium - BLOCK_BASE_PREMIUM);
}

function formsBlock(items: Item[], componentType: string): boolean {
  return items.filter((item) => item.type === componentType).length === BLOCK_SIZE;
}
