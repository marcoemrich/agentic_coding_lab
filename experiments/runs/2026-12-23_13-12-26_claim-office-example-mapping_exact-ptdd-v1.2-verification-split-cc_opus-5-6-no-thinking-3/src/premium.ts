import { COMPONENT, priceListEntry, type Item } from "./price-list.js";

const PERCENT = 100;

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

const CURSE_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;

const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

export interface Customer {
  yearsWithMHPCO: number;
}

function buildingBlockDiscount(items: Item[]): number {
  const blocks = COMPONENT_TYPES.filter(
    (type) => items.filter((item) => item.type === type).length === BLOCK_SIZE,
  );
  return blocks.length * (BLOCK_SIZE * COMPONENT.basePremium - BLOCK_BASE_PREMIUM);
}

function policyBasePremium(items: Item[]): number {
  const listPremium = items.reduce((sum, item) => sum + priceListEntry(item).basePremium, 0);
  return listPremium - buildingBlockDiscount(items);
}

function riskSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const enchantmentPercent =
    (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return (priceListEntry(item).basePremium * (cursePercent + enchantmentPercent)) / PERCENT;
}

function policyModifierPercent(customer: Customer, isFollowUp: boolean): number {
  const loyaltyPercent = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpPercent = isFollowUp ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_SURCHARGE_PERCENT - loyaltyPercent - followUpPercent;
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyModifiers = (basePremium * policyModifierPercent(customer, isFollowUp)) / PERCENT;
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
