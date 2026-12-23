import type { QuoteItem } from "./claimOffice.js";
import { COMPONENT_TERMS, enchantmentLevel, isComponent, itemTerms } from "./itemCatalog.js";
import { roundPremiumInMHPCOFavor } from "./mhpcoRounding.js";

const PROCESSING_FEE = 5;

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function componentGroupBasePremium(count: number): number {
  return count === BLOCK_SIZE ? BLOCK_BASE_PREMIUM : count * COMPONENT_TERMS.basePremium;
}

function componentsBasePremium(components: QuoteItem[]): number {
  const countsByType = new Map<string, number>();
  for (const component of components) {
    countsByType.set(component.type, (countsByType.get(component.type) ?? 0) + 1);
  }
  return [...countsByType.values()].reduce((sum, count) => sum + componentGroupBasePremium(count), 0);
}

function mainItemBasePremium(item: QuoteItem): number {
  return itemTerms(item).basePremium;
}

function mainItemsBasePremium(mainItems: QuoteItem[]): number {
  return mainItems.reduce((sum, item) => sum + mainItemBasePremium(item), 0);
}

function isMainItem(item: QuoteItem): boolean {
  return !isComponent(item);
}

function policyBasePremium(items: QuoteItem[]): number {
  return mainItemsBasePremium(items.filter(isMainItem)) + componentsBasePremium(items.filter(isComponent));
}

const CURSE_SURCHARGE_RATE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;

function isHighlyEnchanted(item: QuoteItem): boolean {
  return enchantmentLevel(item) >= HIGH_ENCHANTMENT_LEVEL;
}

/** Applicable item risk surcharge rates add up. */
function itemRiskSurchargeRate(item: QuoteItem): number {
  const curseRate = item.cursed ? CURSE_SURCHARGE_RATE : 0;
  const enchantmentRate = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_SURCHARGE_RATE : 0;
  return curseRate + enchantmentRate;
}

/** Item-specific modifiers apply to the affected item's own base premium, not the policy total. */
function itemRiskSurcharge(item: QuoteItem): number {
  return mainItemBasePremium(item) * itemRiskSurchargeRate(item);
}

function itemRiskSurcharges(items: QuoteItem[]): number {
  return items.filter(isMainItem).reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
}

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

/** Every quoted item is a first insurance, regardless of customer history. */
const FIRST_INSURANCE_SURCHARGE_RATE = 0.1;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_RATE = 0.2;

function loyaltyDiscountRate(yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_RATE : 0;
}

const FOLLOW_UP_CONTRACT_DISCOUNT_RATE = 0.15;

function followUpContractDiscountRate(previousContracts: number): number {
  return previousContracts > 0 ? FOLLOW_UP_CONTRACT_DISCOUNT_RATE : 0;
}

/** Policy-wide modifiers add up as rates on the policy base premium. */
function policyModifierRate(history: CustomerHistory): number {
  return (
    FIRST_INSURANCE_SURCHARGE_RATE -
    loyaltyDiscountRate(history.yearsWithMHPCO) -
    followUpContractDiscountRate(history.previousContracts)
  );
}

export function quotePremium(items: QuoteItem[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  const policyModifiers = basePremium * policyModifierRate(history);
  return roundPremiumInMHPCOFavor(basePremium + itemRiskSurcharges(items) + policyModifiers + PROCESSING_FEE);
}

