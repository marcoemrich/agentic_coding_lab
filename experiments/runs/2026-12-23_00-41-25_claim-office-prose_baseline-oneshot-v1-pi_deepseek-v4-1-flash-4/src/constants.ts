export const ITEM_CATALOG: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
  rune: { value: 250, premium: 25 },
  moonstone: { value: 250, premium: 25 },
};

export const MAIN_ITEM_TYPES = new Set(['sword', 'amulet', 'staff', 'potion']);
export const COMPONENT_FALLBACK = { value: 250, premium: 25 };
export const COMPONENT_BLOCK_SIZE = 3;
export const COMPONENT_BLOCK_PREMIUM = 60;
export const COMPONENT_BLOCK_PREMIUM_PER_ITEM = COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE;

export const CURSED_FACTOR = { numerator: 3, denominator: 2 };
export const HIGH_ENCHANTMENT_FACTOR = { numerator: 13, denominator: 10 };
export const LOYALTY_FACTOR = { numerator: 4, denominator: 5 };
export const FIRST_CONTRACT_FACTOR = { numerator: 11, denominator: 10 };
export const REPEAT_CONTRACT_FACTOR = { numerator: 17, denominator: 20 };
export const HALF_FACTOR = { numerator: 1, denominator: 2 };

export const HIGH_ENCHANTMENT_QUOTE_THRESHOLD = 5;
export const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
export const LOYALTY_YEARS = 2;
export const PROCESSING_FEE = 5;
export const DEDUCTIBLE = 100;
export const CAP_MULTIPLIER = 2;
export const DRAGON_MATERIAL_KEYWORD = 'dragon';
