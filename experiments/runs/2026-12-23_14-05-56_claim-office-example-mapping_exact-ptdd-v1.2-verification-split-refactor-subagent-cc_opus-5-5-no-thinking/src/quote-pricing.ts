import { basePremiumOf, isComponent } from "./item-catalog.js";

export interface QuoteItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface CustomerHistory {
  yearsWithMHPCO: number;
  isFollowUpContract: boolean;
}

const PROCESSING_FEE = 5;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_BASE_PREMIUM = 60;
const CURSE_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT = 15;
const PERCENT = 100;

export function quotePremium(items: QuoteItem[], history: CustomerHistory): number {
  const policyBase = policyBasePremium(items);
  return roundPremiumInMHPCOsFavor(
    policyBase + itemSpecificSurcharges(items) + policyWideModifiers(policyBase, history) + PROCESSING_FEE,
  );
}

function policyWideModifiers(policyBase: number, history: CustomerHistory): number {
  const firstInsuranceSurcharge = percentOf(policyBase, FIRST_INSURANCE_SURCHARGE_PERCENT);
  const loyaltyDiscount = isLongStandingCustomer(history.yearsWithMHPCO)
    ? percentOf(policyBase, LOYALTY_DISCOUNT_PERCENT)
    : 0;
  const followUpDiscount = history.isFollowUpContract ? percentOf(policyBase, FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT) : 0;
  return firstInsuranceSurcharge - loyaltyDiscount - followUpDiscount;
}

function isLongStandingCustomer(yearsWithMHPCO: number): boolean {
  return yearsWithMHPCO >= LOYALTY_YEARS;
}

function itemSpecificSurcharges(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + percentOf(itemBasePremium(item), riskSurchargePercent(item)), 0);
}

function riskSurchargePercent(item: QuoteItem): number {
  const curse = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const highEnchantment = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return curse + highEnchantment;
}

function isHighlyEnchanted(item: QuoteItem): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}

function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT;
}

function roundPremiumInMHPCOsFavor(premium: number): number {
  return Math.ceil(premium);
}

function policyBasePremium(items: QuoteItem[]): number {
  return [...countAlikeItems(items)].reduce((sum, [itemType, count]) => sum + alikeItemsBasePremium(itemType, count), 0);
}

function countAlikeItems(items: QuoteItem[]): Map<string, number> {
  const countsByType = new Map<string, number>();
  for (const item of items) {
    countsByType.set(item.type, (countsByType.get(item.type) ?? 0) + 1);
  }
  return countsByType;
}

function alikeItemsBasePremium(itemType: string, count: number): number {
  if (formsComponentBlock(itemType, count)) {
    return COMPONENT_BLOCK_BASE_PREMIUM;
  }
  return count * basePremiumOf(itemType);
}

function formsComponentBlock(itemType: string, count: number): boolean {
  return isComponent(itemType) && count === COMPONENT_BLOCK_SIZE;
}

function itemBasePremium(item: QuoteItem): number {
  return basePremiumOf(item.type);
}
