import type { Customer, Item, QuoteResult, QuoteStep } from "./claim-office.js";
import { BASE_PREMIUMS, COMPONENT_BASE_PREMIUM, COMPONENT_TYPES, isListedItemType } from "./price-list.js";

const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const CURSED_SURCHARGE = 0.5;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FOLLOW_UP_CONTRACT_DISCOUNT = 0.15;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;

function isComponent(item: Item): boolean {
  return COMPONENT_TYPES.includes(item.type);
}

function alikeComponentsBasePremiumOf(count: number): number {
  return count === BLOCK_SIZE ? BLOCK_BASE_PREMIUM : count * COMPONENT_BASE_PREMIUM;
}

function componentsBasePremiumOf(items: Item[]): number {
  return COMPONENT_TYPES.map((type) => items.filter((item) => item.type === type).length)
    .reduce((sum, count) => sum + alikeComponentsBasePremiumOf(count), 0);
}

function mainItemBasePremiumOf(item: Item): number {
  return BASE_PREMIUMS[item.type];
}

function mainItemsBasePremiumOf(items: Item[]): number {
  return items
    .filter((item) => !isComponent(item))
    .reduce((sum, item) => sum + mainItemBasePremiumOf(item), 0);
}

function policyBasePremiumOf(items: Item[]): number {
  return mainItemsBasePremiumOf(items) + componentsBasePremiumOf(items);
}

function cursedSurchargeOf(item: Item): number {
  return item.cursed === true ? mainItemBasePremiumOf(item) * CURSED_SURCHARGE : 0;
}

function highEnchantmentSurchargeOf(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
    ? mainItemBasePremiumOf(item) * HIGH_ENCHANTMENT_SURCHARGE
    : 0;
}

function itemSurchargesOf(items: Item[]): number {
  return items.reduce((sum, item) => sum + cursedSurchargeOf(item) + highEnchantmentSurchargeOf(item), 0);
}

function premiumRoundedInMhpcoFavor(premium: number): number {
  return Math.ceil(premium);
}

function isLongStandingCustomer(customer: Customer): boolean {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS;
}

function policyWideModifiersOf(policyBasePremium: number, customer: Customer, isFollowUpContract: boolean): number {
  const firstInsuranceSurcharge = policyBasePremium * FIRST_INSURANCE_SURCHARGE;
  const loyaltyDiscount = isLongStandingCustomer(customer) ? policyBasePremium * LOYALTY_DISCOUNT : 0;
  const followUpDiscount = isFollowUpContract ? policyBasePremium * FOLLOW_UP_CONTRACT_DISCOUNT : 0;
  return firstInsuranceSurcharge - loyaltyDiscount - followUpDiscount;
}

function assertKnownItemTypes(items: Item[]): void {
  const unknown = items.find((item) => !isListedItemType(item.type));
  if (unknown) {
    throw new Error(`Unknown item type: ${unknown.type}`);
  }
}

export function quote(step: QuoteStep, customer: Customer, isFollowUpContract: boolean): QuoteResult {
  assertKnownItemTypes(step.items);
  const policyBasePremium = policyBasePremiumOf(step.items);
  return {
    premium: premiumRoundedInMhpcoFavor(
      policyBasePremium +
        itemSurchargesOf(step.items) +
        policyWideModifiersOf(policyBasePremium, customer, isFollowUpContract) +
        PROCESSING_FEE,
    ),
  };
}
