export interface ItemSpec {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const SWORD_VALUE = 1000;
const SWORD_PREMIUM = 100;
const AMULET_VALUE = 600;
const AMULET_PREMIUM = 60;
const STAFF_VALUE = 800;
const STAFF_PREMIUM = 80;
const POTION_VALUE = 400;
const POTION_PREMIUM = 40;
const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;

export const ITEM_CATALOG: Record<string, ItemSpec> = {
  sword: { insuranceValue: SWORD_VALUE, basePremium: SWORD_PREMIUM, isComponent: false },
  amulet: { insuranceValue: AMULET_VALUE, basePremium: AMULET_PREMIUM, isComponent: false },
  staff: { insuranceValue: STAFF_VALUE, basePremium: STAFF_PREMIUM, isComponent: false },
  potion: { insuranceValue: POTION_VALUE, basePremium: POTION_PREMIUM, isComponent: false },
  rune: { insuranceValue: COMPONENT_VALUE, basePremium: COMPONENT_PREMIUM, isComponent: true },
  moonstone: { insuranceValue: COMPONENT_VALUE, basePremium: COMPONENT_PREMIUM, isComponent: true },
};

export const COMPONENT_BUNDLE_SIZE = 3;
export const COMPONENT_BUNDLE_PREMIUM = 60;

export const CURSED_SURCHARGE_RATE = 0.5;
export const HIGH_ENCHANTMENT_QUOTE_THRESHOLD = 5;
export const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;

export const LOYALTY_YEARS_THRESHOLD = 2;
export const LOYALTY_DISCOUNT_RATE = 0.2;
export const FIRST_CONTRACT_SURCHARGE_RATE = 0.1;
export const SUBSEQUENT_CONTRACT_DISCOUNT_RATE = 0.15;
export const PROCESSING_FEE = 5;

export const DEDUCTIBLE_PER_EVENT = 100;
export const PAYOUT_CAP_MULTIPLIER = 2;
export const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;
export const DRAGON_MATERIAL_KEYWORD = 'dragon';
export const FLOAT_EPSILON = 1e-9;
