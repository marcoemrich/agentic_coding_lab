import { alikeComponentsBasePremium } from "./building-block.js";
import type { Item } from "./item.js";
import { COMPONENT_TYPES, isComponent, listedBasePremium } from "./price-list.js";

function mainItemsBasePremium(items: Item[]): number {
  return items
    .filter((item) => !isComponent(item.type))
    .reduce((sum, item) => sum + listedBasePremium(item.type), 0);
}

function componentsBasePremium(items: Item[]): number {
  return COMPONENT_TYPES.reduce((sum, componentType) => {
    const count = items.filter((item) => item.type === componentType).length;
    return sum + alikeComponentsBasePremium(componentType, count);
  }, 0);
}

export function policyBasePremium(items: Item[]): number {
  return mainItemsBasePremium(items) + componentsBasePremium(items);
}
