export type ItemInput = { type: string; material?: string; enchantment?: number; cursed?: boolean };

/** The MHPCO price list: insurance value and base premium per main item type. */
const MAIN_ITEM_PRICES: Record<string, { insuranceValue: number; basePremium: number }> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};
const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
const COMPONENT_INSURANCE_VALUE = 250;
export const COMPONENT_BASE_PREMIUM = 25;

export const isMainItem = (item: ItemInput): boolean => item.type in MAIN_ITEM_PRICES;

export const isComponent = (item: ItemInput): boolean => COMPONENT_TYPES.has(item.type);

export const mainItemBasePremium = (item: ItemInput): number => MAIN_ITEM_PRICES[item.type].basePremium;

export const insuranceValue = (item: ItemInput): number =>
  MAIN_ITEM_PRICES[item.type]?.insuranceValue ?? COMPONENT_INSURANCE_VALUE;
