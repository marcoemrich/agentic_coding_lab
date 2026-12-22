import type { Item } from './model';

export interface Tariff {
  insuranceValue: number;
  basePremium: number;
}

const MAIN_ITEM_TARIFFS: ReadonlyMap<string, Tariff> = new Map([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
]);

// The price list names runes and moonstones only as examples of components,
// so every type that is not a main item is tariffed as a component.
export const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: 25 };

export const BLOCK_SIZE = 3;
export const BLOCK_BASE_PREMIUM = 60;

export function isComponent(type: string): boolean {
  return !MAIN_ITEM_TARIFFS.has(type);
}

export function tariffFor(type: string): Tariff {
  return MAIN_ITEM_TARIFFS.get(type) ?? COMPONENT_TARIFF;
}

export function insuranceSum(items: readonly Item[]): number {
  return items.reduce((sum, item) => sum + tariffFor(item.type).insuranceValue, 0);
}
