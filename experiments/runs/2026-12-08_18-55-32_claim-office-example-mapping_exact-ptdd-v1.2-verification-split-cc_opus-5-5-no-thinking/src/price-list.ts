import type { Item } from "./item.js";

interface Tariff {
  insuranceValue: number;
  basePremium: number;
}

const MAIN_ITEMS: Record<string, Tariff> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

const COMPONENT_TYPES = ["rune", "moonstone"];
const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: 25 };
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function alikeComponentsBasePremium(count: number): number {
  return count === BLOCK_SIZE ? BLOCK_BASE_PREMIUM : count * COMPONENT_TARIFF.basePremium;
}

function componentsBasePremium(items: Item[]): number {
  return COMPONENT_TYPES.reduce(
    (sum, type) => sum + alikeComponentsBasePremium(items.filter((item) => item.type === type).length),
    0,
  );
}

function tariff(item: Item): Tariff {
  if (COMPONENT_TYPES.includes(item.type)) {
    return COMPONENT_TARIFF;
  }
  const mainItemTariff = MAIN_ITEMS[item.type];
  if (!mainItemTariff) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return mainItemTariff;
}

export function itemBasePremium(item: Item): number {
  return tariff(item).basePremium;
}

export function policyBasePremium(items: Item[]): number {
  const mainItems = items.filter((item) => !COMPONENT_TYPES.includes(item.type));
  const mainItemsBasePremium = mainItems.reduce((sum, item) => sum + tariff(item).basePremium, 0);
  return mainItemsBasePremium + componentsBasePremium(items);
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + tariff(item).insuranceValue, 0);
}
