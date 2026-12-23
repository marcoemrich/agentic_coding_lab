export interface ItemSpec {
  insuranceValue: number;
  basePremium: number;
}

export const MAIN_ITEMS: Record<string, ItemSpec> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

export const COMPONENT_INSURANCE_VALUE = 250;
export const COMPONENT_BASE_PREMIUM = 25;
export const COMPONENT_BLOCK_SIZE = 3;
export const COMPONENT_BLOCK_PREMIUM = 60;

export function isMainItem(type: string): boolean {
  return Object.prototype.hasOwnProperty.call(MAIN_ITEMS, type);
}

export function insuranceValueFor(type: string): number {
  if (isMainItem(type)) {
    return MAIN_ITEMS[type].insuranceValue;
  }
  return COMPONENT_INSURANCE_VALUE;
}

export function mainItemSpec(type: string): ItemSpec {
  return MAIN_ITEMS[type];
}
