import { listPrice, type Item } from "./price-list.js";
import { roundPremiumInFavorOfMHPCO } from "./rounding.js";

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
const PROCESSING_FEE = 5;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const PERCENT = 100;

function isBuildingBlock(type: string, count: number): boolean {
  return COMPONENT_TYPES.has(type) && count === BLOCK_SIZE;
}

function alikeItemsBasePremium(type: string, count: number): number {
  return isBuildingBlock(type, count) ? BLOCK_BASE_PREMIUM : count * listPrice(type).basePremium;
}

function policyBasePremium(items: Item[]): number {
  const types = items.map((item) => item.type);
  return [...new Set(types)].reduce(
    (sum, type) => sum + alikeItemsBasePremium(type, types.filter((other) => other === type).length),
    0,
  );
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT;
}

function itemRiskSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return (listPrice(item.type).basePremium * (cursePercent + enchantmentPercent)) / PERCENT;
}

function policyModifierPercent({ yearsWithMHPCO, previousContracts }: CustomerHistory): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscount = previousContracts > 0 ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
  const policyModifier = (basePremium * policyModifierPercent(history)) / PERCENT;
  return roundPremiumInFavorOfMHPCO(basePremium + riskSurcharges + policyModifier + PROCESSING_FEE);
}
