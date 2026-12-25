import type { Item } from "./item.js";
import { COMPONENT, COMPONENT_TYPES, priceListEntry } from "./price-list.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const PERCENT = 100;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_SURCHARGE_LEVEL = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function buildingBlockDiscount(items: Item[]): number {
  return COMPONENT_TYPES.reduce((discount, type) => {
    const alike = items.filter((item) => item.type === type).length;
    return alike === BLOCK_SIZE ? discount + BLOCK_SIZE * COMPONENT.basePremium - BLOCK_PREMIUM : discount;
  }, 0);
}

function policyBasePremium(items: Item[]): number {
  const listPrice = items.reduce((sum, item) => sum + priceListEntry(item).basePremium, 0);
  return listPrice - buildingBlockDiscount(items);
}

function firstInsuranceSurcharge(policyBase: number): number {
  return (policyBase * FIRST_INSURANCE_PERCENT) / PERCENT;
}

function curseSurchargePercent(item: Item): number {
  return item.cursed ? CURSE_PERCENT : 0;
}

function highEnchantmentSurchargePercent(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_SURCHARGE_LEVEL ? HIGH_ENCHANTMENT_PERCENT : 0;
}

function itemSurcharge(item: Item): number {
  const percent = curseSurchargePercent(item) + highEnchantmentSurchargePercent(item);
  return (priceListEntry(item).basePremium * percent) / PERCENT;
}

function itemSpecificSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemSurcharge(item), 0);
}

function loyaltyDiscount(policyBase: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? (policyBase * LOYALTY_DISCOUNT_PERCENT) / PERCENT : 0;
}

function followUpDiscount(policyBase: number, isFollowUpContract: boolean): number {
  return isFollowUpContract ? (policyBase * FOLLOW_UP_DISCOUNT_PERCENT) / PERCENT : 0;
}

export interface CustomerHistory {
  yearsWithMHPCO: number;
  isFollowUpContract: boolean;
}

function policyWideModifiers(policyBase: number, history: CustomerHistory): number {
  return (
    firstInsuranceSurcharge(policyBase) -
    loyaltyDiscount(policyBase, history.yearsWithMHPCO) -
    followUpDiscount(policyBase, history.isFollowUpContract)
  );
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  return Math.ceil(basePremium + itemSpecificSurcharges(items) + policyWideModifiers(basePremium, history) + PROCESSING_FEE);
}
