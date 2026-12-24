import type { Item } from "./scenario";

interface Tariff {
  basePremium: number;
  insuranceValue: number;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: COMPONENT_BASE_PREMIUM };

const MAIN_ITEM_TARIFFS = new Map<string, Tariff>([
  ["sword", { insuranceValue: 1000, basePremium: 100 }],
  ["amulet", { insuranceValue: 600, basePremium: 60 }],
  ["staff", { insuranceValue: 800, basePremium: 80 }],
  ["potion", { insuranceValue: 400, basePremium: 40 }],
]);
const COMPONENT_TARIFFS = new Map(
  COMPONENT_TYPES.map((componentType) => [componentType, COMPONENT_TARIFF]),
);
const ITEM_TARIFFS = new Map([...MAIN_ITEM_TARIFFS, ...COMPONENT_TARIFFS]);

function tariffOf(item: Item): Tariff {
  const tariff = ITEM_TARIFFS.get(item.type);
  if (tariff === undefined) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return tariff;
}

export function itemBasePremium(item: Item): number {
  return tariffOf(item).basePremium;
}

export function insuranceValue(item: Item): number {
  return tariffOf(item).insuranceValue;
}
