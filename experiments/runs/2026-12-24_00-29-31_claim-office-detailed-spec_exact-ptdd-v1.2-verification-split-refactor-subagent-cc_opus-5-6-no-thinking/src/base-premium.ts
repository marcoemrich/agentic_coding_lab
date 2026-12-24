import { COMPONENT_TERMS, COMPONENT_TYPES, termsFor } from "./item-terms.js";
import type { Item } from "./scenario.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function sum(amounts: number[]): number {
  return amounts.reduce((total, amount) => total + amount, 0);
}

export function individualBasePremium(item: Item): number {
  return termsFor(item.type).basePremium;
}

function alikeComponentsBasePremium(count: number): number {
  const formsBuildingBlock = count === BLOCK_SIZE;
  return formsBuildingBlock ? BLOCK_BASE_PREMIUM : count * COMPONENT_TERMS.basePremium;
}

function mainItemsBasePremium(items: Item[]): number {
  const mainItems = items.filter((item) => !COMPONENT_TYPES.includes(item.type));
  return sum(mainItems.map(individualBasePremium));
}

function componentsBasePremium(items: Item[]): number {
  return sum(
    COMPONENT_TYPES.map((type) =>
      alikeComponentsBasePremium(items.filter((item) => item.type === type).length),
    ),
  );
}

export function policyBasePremium(items: Item[]): number {
  return mainItemsBasePremium(items) + componentsBasePremium(items);
}
