const PROCESSING_FEE = 5;
const BASE_PREMIUMS: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 };
const FIRST_INSURANCE_RATE = 0.1;
const FOLLOW_UP_RATE = 0.15;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
const CURSED_RISK_RATE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_RATE = 0.3;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

export type Item = { type: string; cursed?: boolean; enchantment?: number };

function isComponentBlock(items: Item[]): boolean {
  return items.length === COMPONENT_BLOCK_SIZE && ["rune", "moonstone"].includes(items[0].type);
}

function alikeItemsBasePremium(items: Item[]): number {
  return isComponentBlock(items) ? COMPONENT_BLOCK_PREMIUM : items.length * BASE_PREMIUMS[items[0].type];
}

function policyBasePremium(items: Item[]): number {
  return [...new Set(items.map(item => item.type))].reduce((sum, type) => {
    const alike = items.filter(item => item.type === type);
    return sum + alikeItemsBasePremium(alike);
  }, 0);
}

function firstInsuranceSurcharge(basePremium: number): number {
  return basePremium * FIRST_INSURANCE_RATE;
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? basePremium * LOYALTY_RATE : 0;
}

function followUpContractDiscount(basePremium: number, hasPreviousContract: boolean): number {
  return hasPreviousContract ? basePremium * FOLLOW_UP_RATE : 0;
}

function cursedRiskSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + (item.cursed ? BASE_PREMIUMS[item.type] * CURSED_RISK_RATE : 0), 0);
}

function highEnchantmentSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? BASE_PREMIUMS[item.type] * HIGH_ENCHANTMENT_RATE : 0), 0);
}

function roundPremiumInOfficeFavor(unroundedPremium: number): number {
  return Math.ceil(unroundedPremium);
}

function requireKnownQuoteItems(items: Item[]): void {
  for (const item of items) {
    if (!Object.hasOwn(BASE_PREMIUMS, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  }
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, hasPreviousContract: boolean): number {
  requireKnownQuoteItems(items);
  const base = policyBasePremium(items);
  const curse = cursedRiskSurcharge(items);
  const enchantment = highEnchantmentSurcharge(items);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const followUp = followUpContractDiscount(base, hasPreviousContract);
  return roundPremiumInOfficeFavor(base + curse + enchantment + firstInsuranceSurcharge(base) - loyalty - followUp + PROCESSING_FEE);
}
