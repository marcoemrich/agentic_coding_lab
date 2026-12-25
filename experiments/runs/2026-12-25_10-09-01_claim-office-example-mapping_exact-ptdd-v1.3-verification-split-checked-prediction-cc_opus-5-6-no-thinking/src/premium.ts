import type { Item } from "./item.js";
import { percentOf } from "./percent.js";
import { COMPONENT_PRICE, COMPONENT_TYPES, priceOf } from "./price-list.js";

export interface Customer {
  yearsWithMHPCO: number;
}

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyModifiers = percentOf(policyModifierPercent(customer, isFollowUp), basePremium);
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}

function policyModifierPercent(customer: Customer, isFollowUp: boolean): number {
  const loyaltyDiscount = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

function riskSurcharge(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(cursedPercent + enchantmentPercent, priceOf(item.type).basePremium);
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}

function policyBasePremium(items: Item[]): number {
  const listPrice = items.reduce((sum, item) => sum + priceOf(item.type).basePremium, 0);
  return listPrice - buildingBlockSaving(items);
}

function buildingBlockSaving(items: Item[]): number {
  const blocks = COMPONENT_TYPES.filter((type) => formsBuildingBlock(items, type));
  return blocks.length * (BLOCK_SIZE * COMPONENT_PRICE.basePremium - BLOCK_BASE_PREMIUM);
}

function formsBuildingBlock(items: Item[], componentType: string): boolean {
  return items.filter((item) => item.type === componentType).length === BLOCK_SIZE;
}
