export const COMPONENT_TYPES = ["rune", "moonstone"];
export const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_INSURANCE_VALUE = 250;

export const BASE_PREMIUMS: Record<string, number> = {
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
  ...everyComponentAt(COMPONENT_BASE_PREMIUM),
};

export const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  ...everyComponentAt(COMPONENT_INSURANCE_VALUE),
};

export function assertKnownItemType(type: string): void {
  if (!Object.hasOwn(BASE_PREMIUMS, type)) {
    throw new Error(`Unknown item type: ${type}`);
  }
}

function everyComponentAt(amount: number): Record<string, number> {
  return Object.fromEntries(COMPONENT_TYPES.map((type) => [type, amount]));
}
