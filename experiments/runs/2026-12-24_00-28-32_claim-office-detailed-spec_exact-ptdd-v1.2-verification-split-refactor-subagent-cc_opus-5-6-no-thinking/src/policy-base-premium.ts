import { COMPONENT_BASE_PREMIUM, COMPONENT_TYPES, itemBasePremium } from "./item-tariff";
import type { Item } from "./scenario";

const BUILDING_BLOCK_SIZE = 3;
const BUILDING_BLOCK_BASE_PREMIUM = 60;

function formsBuildingBlock(alikeComponents: Item[]): boolean {
  return alikeComponents.length === BUILDING_BLOCK_SIZE;
}

function buildingBlockReduction(alikeComponents: Item[]): number {
  return formsBuildingBlock(alikeComponents)
    ? BUILDING_BLOCK_SIZE * COMPONENT_BASE_PREMIUM - BUILDING_BLOCK_BASE_PREMIUM
    : 0;
}

function totalBuildingBlockReduction(items: Item[]): number {
  return COMPONENT_TYPES.map((componentType) =>
    items.filter((item) => item.type === componentType),
  ).reduce((sum, alikeComponents) => sum + buildingBlockReduction(alikeComponents), 0);
}

export function policyBasePremium(items: Item[]): number {
  const individualPremiums = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  return individualPremiums - totalBuildingBlockReduction(items);
}
