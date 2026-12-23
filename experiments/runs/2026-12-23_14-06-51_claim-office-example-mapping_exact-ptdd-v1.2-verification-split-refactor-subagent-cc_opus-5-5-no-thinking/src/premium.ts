import { COMPONENT_BASE_PREMIUM, isComponent, isMainItem, mainItemBasePremium, type ItemInput } from "./catalogue.js";
import { roundPremiumInMhpcoFavor } from "./mhpco-rounding.js";

export type Customer = { yearsWithMHPCO: number };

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

const percentOf = (amount: number, percent: number): number => (amount * percent) / PERCENT;

/** Highly enchanted items (enchantment level >= 5) carry a premium risk surcharge. */
const isHighlyEnchanted = (item: ItemInput): boolean => (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;

function alikeComponentsBasePremium(count: number): number {
  return count === COMPONENT_BLOCK_SIZE ? COMPONENT_BLOCK_BASE_PREMIUM : count * COMPONENT_BASE_PREMIUM;
}

/** Components are alike when they share the same type (runes with runes, moonstones with moonstones). */
function alikeComponentCounts(components: ItemInput[]): number[] {
  const countsByType = new Map<string, number>();
  for (const component of components) {
    countsByType.set(component.type, (countsByType.get(component.type) ?? 0) + 1);
  }
  return [...countsByType.values()];
}

function componentsBasePremium(components: ItemInput[]): number {
  return alikeComponentCounts(components).reduce((sum, count) => sum + alikeComponentsBasePremium(count), 0);
}

function policyBasePremium(items: ItemInput[]): number {
  const mainItems = items.filter(isMainItem);
  const components = items.filter(isComponent);
  return mainItems.reduce((sum, item) => sum + mainItemBasePremium(item), 0) + componentsBasePremium(components);
}

function itemRiskSurcharge(item: ItemInput): number {
  const curse = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const highEnchantment = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return percentOf(mainItemBasePremium(item), curse + highEnchantment);
}

function itemRiskSurcharges(items: ItemInput[]): number {
  return items.filter(isMainItem).reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
}

/** Long-standing customers (>= 2 years of business with MHPCO) receive a loyalty discount. */
const isLongStandingCustomer = (customer: Customer): boolean => customer.yearsWithMHPCO >= LOYALTY_YEARS;

/** Policy-wide modifiers apply to the policy base premium; every quoted item counts as a first insurance. */
function policyWideModifiers(basePremium: number, customer: Customer, followUpContract: boolean): number {
  const loyalty = isLongStandingCustomer(customer) ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUp = followUpContract ? FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT : 0;
  return percentOf(basePremium, FIRST_INSURANCE_SURCHARGE_PERCENT - loyalty - followUp);
}

function assertKnownItemTypes(items: ItemInput[]): void {
  const unknown = items.find((item) => !isMainItem(item) && !isComponent(item));
  if (unknown) throw new Error(`Unknown item type: ${unknown.type}`);
}

export function quotePremium(items: ItemInput[], customer: Customer, followUpContract: boolean): number {
  assertKnownItemTypes(items);
  const basePremium = policyBasePremium(items);
  const modifiers = policyWideModifiers(basePremium, customer, followUpContract);
  const premium = basePremium + itemRiskSurcharges(items) + modifiers + PROCESSING_FEE;
  return roundPremiumInMhpcoFavor(premium);
}
