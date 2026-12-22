export const PRICE_LIST: Record<string, { value: number; basePremium: number; isComponent: boolean }> = {
  sword: { value: 1000, basePremium: 100, isComponent: false },
  amulet: { value: 600, basePremium: 60, isComponent: false },
  staff: { value: 800, basePremium: 80, isComponent: false },
  potion: { value: 400, basePremium: 40, isComponent: false },
  rune: { value: 250, basePremium: 25, isComponent: true },
  moonstone: { value: 250, basePremium: 25, isComponent: true },
};

export const DEFAULT_COMPONENT_PRICE = { value: 250, basePremium: 25, isComponent: true };

export const COMPONENT_BUNDLE_SIZE = 3;
export const COMPONENT_BUNDLE_BASE_PREMIUM = 60;

export const CURSED_SURCHARGE_RATE = 0.5;
export const HIGH_ENCHANTMENT_PREMIUM_THRESHOLD = 5;
export const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;

export const LOYALTY_YEARS_THRESHOLD = 2;
export const LOYALTY_DISCOUNT_RATE = 0.2;
export const FIRST_CONTRACT_SURCHARGE_RATE = 0.1;
export const SUBSEQUENT_CONTRACT_DISCOUNT_RATE = 0.15;
export const PROCESSING_FEE = 5;

export const CLAIM_DEDUCTIBLE = 100;
export const POLICY_CAP_MULTIPLIER = 2;
export const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;
export const EPSILON = 1e-9;
export const DRAGON_MATERIAL = 'dragon';
