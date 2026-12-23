import type { Customer, InsuredItem } from "./claimOffice.js";
import { isComponent } from "./itemCatalog.js";

const PROCESSING_FEE = 5;
const MAIN_ITEM_BASE_PREMIUMS: Record<string, number> = {
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
};
const CURSE_SURCHARGE_RATE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;
const HIGH_ENCHANTMENT_LEVEL = 5;
const FIRST_INSURANCE_SURCHARGE_RATE = 0.1;
const LOYALTY_DISCOUNT_RATE = 0.2;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_CONTRACT_DISCOUNT_RATE = 0.15;

const COMPONENT_BASE_PREMIUM = 25;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function countByType(items: InsuredItem[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return counts;
}

function alikeComponentsBasePremium(count: number): number {
  if (count === BLOCK_SIZE) {
    return BLOCK_BASE_PREMIUM;
  }
  return count * COMPONENT_BASE_PREMIUM;
}

function knownMainItemBasePremium(type: string): number {
  const basePremium = MAIN_ITEM_BASE_PREMIUMS[type];
  if (basePremium === undefined) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return basePremium;
}

function typeBasePremium(type: string, count: number): number {
  if (isComponent(type)) {
    return alikeComponentsBasePremium(count);
  }
  return count * knownMainItemBasePremium(type);
}

function policyBasePremium(items: InsuredItem[]): number {
  let sum = 0;
  for (const [type, count] of countByType(items)) {
    sum += typeBasePremium(type, count);
  }
  return sum;
}

function itemBasePremium(item: InsuredItem): number {
  return MAIN_ITEM_BASE_PREMIUMS[item.type];
}

function curseSurcharge(item: InsuredItem): number {
  return item.cursed ? itemBasePremium(item) * CURSE_SURCHARGE_RATE : 0;
}

function highEnchantmentSurcharge(item: InsuredItem): number {
  const isHighlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
  return isHighlyEnchanted ? itemBasePremium(item) * HIGH_ENCHANTMENT_SURCHARGE_RATE : 0;
}

function itemSpecificSurcharges(items: InsuredItem[]): number {
  return items.reduce((sum, item) => sum + curseSurcharge(item) + highEnchantmentSurcharge(item), 0);
}

function firstInsuranceSurcharge(basePremium: number): number {
  return basePremium * FIRST_INSURANCE_SURCHARGE_RATE;
}

function loyaltyDiscount(customer: Customer, basePremium: number): number {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS ? basePremium * LOYALTY_DISCOUNT_RATE : 0;
}

function followUpContractDiscount(isFollowUpContract: boolean, basePremium: number): number {
  return isFollowUpContract ? basePremium * FOLLOW_UP_CONTRACT_DISCOUNT_RATE : 0;
}

function policyWideModifiers(customer: Customer, isFollowUpContract: boolean, basePremium: number): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(customer, basePremium) -
    followUpContractDiscount(isFollowUpContract, basePremium)
  );
}

function roundPremiumInMHPCOFavor(premium: number): number {
  return Math.ceil(premium);
}

export function quotePremium(customer: Customer, isFollowUpContract: boolean, items: InsuredItem[]): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInMHPCOFavor(
    basePremium +
      itemSpecificSurcharges(items) +
      policyWideModifiers(customer, isFollowUpContract, basePremium) +
      PROCESSING_FEE,
  );
}

export function isFollowUpContract(precedingContracts: number): boolean {
  return precedingContracts > 0;
}
