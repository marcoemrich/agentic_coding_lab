import type { Item } from "./item.js";
import { isComponent, listingOf } from "./price-list.js";

export interface Customer {
  yearsWithMHPCO: number;
}

const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const FIRST_INSURANCE_PERCENT = 10;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const CURSE_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;

function percentOf(amount: number, percent: number): number {
  const whole = 100;
  return (amount * percent) / whole;
}

function roundPremiumInOfficesFavor(amount: number): number {
  return Math.ceil(amount);
}

function alikeItemsPremium(type: string, count: number): number {
  const isBuildingBlock = isComponent(type) && count === BLOCK_SIZE;
  return isBuildingBlock ? BLOCK_PREMIUM : count * listingOf(type).basePremium;
}

function policyBasePremium(items: Item[]): number {
  const types = [...new Set(items.map((item) => item.type))];
  return types.reduce((sum, type) => {
    const count = items.filter((item) => item.type === type).length;
    return sum + alikeItemsPremium(type, count);
  }, 0);
}

function isHighlyEnchanted({ enchantment = 0 }: Item): boolean {
  return enchantment >= HIGH_ENCHANTMENT_LEVEL;
}

function riskSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return percentOf(listingOf(item.type).basePremium, cursePercent + enchantmentPercent);
}

function policyWideModifierPercent(customer: Customer, isFollowUp: boolean): number {
  const loyaltyDiscount = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyWideModifiers = percentOf(basePremium, policyWideModifierPercent(customer, isFollowUp));
  return roundPremiumInOfficesFavor(
    basePremium + riskSurcharges + policyWideModifiers + PROCESSING_FEE,
  );
}
