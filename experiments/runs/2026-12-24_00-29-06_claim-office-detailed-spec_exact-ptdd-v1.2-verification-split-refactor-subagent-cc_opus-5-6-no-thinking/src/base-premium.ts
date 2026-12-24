import { BASE_PREMIUMS, COMPONENT_BASE_PREMIUM, COMPONENT_TYPES } from "./items.js";
import type { Item } from "./scenario.js";

const BUILDING_BLOCK_SIZE = 3;
const BUILDING_BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  return mainItemsBasePremium(items) + componentsBasePremium(items);
}

function mainItemsBasePremium(items: Item[]): number {
  return items
    .filter((item) => !COMPONENT_TYPES.includes(item.type))
    .reduce((sum, item) => sum + BASE_PREMIUMS[item.type], 0);
}

function componentsBasePremium(items: Item[]): number {
  return COMPONENT_TYPES.reduce((sum, type) => {
    const alikeCount = items.filter((item) => item.type === type).length;
    return sum + alikeComponentsBasePremium(alikeCount);
  }, 0);
}

function alikeComponentsBasePremium(count: number): number {
  return count === BUILDING_BLOCK_SIZE ? BUILDING_BLOCK_BASE_PREMIUM : count * COMPONENT_BASE_PREMIUM;
}
