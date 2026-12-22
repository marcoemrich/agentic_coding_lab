export interface Tariff {
  /** Insurance value in G. */
  insuranceValue: number;
  /** Base premium in G. */
  basePremium: number;
}

const MAIN_ITEM_TARIFFS = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
} satisfies Record<string, Tariff>;

const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: 25 };

const COMPONENT_TYPES = ['rune', 'moonstone'] as const;

/** A building block of alike components is offered at a special base premium. */
export const COMPONENT_BLOCK = { size: 3, basePremium: 60 };

export type MainItemType = keyof typeof MAIN_ITEM_TARIFFS;
export type ComponentType = (typeof COMPONENT_TYPES)[number];
export type ItemType = MainItemType | ComponentType;

export const ITEM_TYPES: readonly ItemType[] = [
  ...(Object.keys(MAIN_ITEM_TARIFFS) as MainItemType[]),
  ...COMPONENT_TYPES,
];

export function isItemType(type: string): type is ItemType {
  return (ITEM_TYPES as readonly string[]).includes(type);
}

export function isComponentType(type: ItemType): type is ComponentType {
  return (COMPONENT_TYPES as readonly string[]).includes(type);
}

export function tariffFor(type: ItemType): Tariff {
  return isComponentType(type) ? COMPONENT_TARIFF : MAIN_ITEM_TARIFFS[type];
}
