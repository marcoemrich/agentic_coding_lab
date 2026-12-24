import { COMPONENT_TYPES, tariffOf, type Item } from "./items.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function basePremiumWithBlocks(items: Item[]): number {
  const mainItems = items.filter((item) => !COMPONENT_TYPES.includes(item.type));
  return COMPONENT_TYPES.reduce(
    (sum, type) => sum + alikeComponentsPremium(items.filter((item) => item.type === type)),
    sumOfBasePremiums(mainItems),
  );
}

function alikeComponentsPremium(components: Item[]): number {
  return components.length === BLOCK_SIZE ? BLOCK_BASE_PREMIUM : sumOfBasePremiums(components);
}

function sumOfBasePremiums(items: Item[]): number {
  return items.reduce((sum, item) => sum + tariffOf(item).basePremium, 0);
}
