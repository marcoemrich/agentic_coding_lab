// The MHPCO price list: each item's insurance value and base premium.
// Components share one insurance value and one per-component base premium.
export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT_INSURANCE_VALUE = 250;
export const COMPONENT_BASE_PREMIUM = 25;

export const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  ...Object.fromEntries(COMPONENT_TYPES.map((type) => [type, COMPONENT_INSURANCE_VALUE])),
};
export const BASE_PREMIUMS: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 };

export function isListedItemType(type: string): boolean {
  return Object.hasOwn(INSURANCE_VALUES, type);
}
