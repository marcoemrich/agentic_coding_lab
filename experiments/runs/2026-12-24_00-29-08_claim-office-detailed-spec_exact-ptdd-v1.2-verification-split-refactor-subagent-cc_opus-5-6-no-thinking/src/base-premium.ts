import { sum } from "./amounts.js";
import { COMPONENT_TYPES, basePremiumOf, isComponent } from "./item-catalogue.js";
import type { Item } from "./item.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function policyBasePremium(items: Item[]): number {
  const mainItemPremiums = items
    .filter((item) => !isComponent(item.type))
    .map((item) => basePremiumOf(item.type));
  const componentPremiums = COMPONENT_TYPES.map((type) =>
    alikeComponentsBasePremium(type, items.filter((item) => item.type === type).length),
  );
  return sum([...mainItemPremiums, ...componentPremiums]);
}

function alikeComponentsBasePremium(type: string, count: number): number {
  return count === BLOCK_SIZE ? BLOCK_BASE_PREMIUM : count * basePremiumOf(type);
}
