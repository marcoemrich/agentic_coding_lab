import { catalogueEntry } from "./catalogue.js";
import type { CatalogueEntry, Item } from "./catalogue.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const CURSED_PERCENT = 50;
const ENCHANTMENT_RISK_PERCENT = 30;
const RISKY_ENCHANTMENT_LEVEL = 5;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const WHOLE_PERCENT = 100;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function percentOf(percent: number, amount: number): number {
  return (amount * percent) / WHOLE_PERCENT;
}

function premiumForAlikeItems(entry: CatalogueEntry, count: number): number {
  const formsBuildingBlock = entry.isComponent && count === BLOCK_SIZE;
  return formsBuildingBlock ? BLOCK_PREMIUM : count * entry.basePremium;
}

function policyBasePremium(items: Item[]): number {
  const types = [...new Set(items.map((item) => item.type))];
  return types.reduce((total, type) => {
    const count = items.filter((item) => item.type === type).length;
    return total + premiumForAlikeItems(catalogueEntry(type), count);
  }, 0);
}

function itemRiskSurcharge(item: Item): number {
  const { basePremium } = catalogueEntry(item.type);
  const cursedSurcharge = item.cursed ? percentOf(CURSED_PERCENT, basePremium) : 0;
  const isRiskilyEnchanted = (item.enchantment ?? 0) >= RISKY_ENCHANTMENT_LEVEL;
  const enchantmentSurcharge = isRiskilyEnchanted ? percentOf(ENCHANTMENT_RISK_PERCENT, basePremium) : 0;
  return cursedSurcharge + enchantmentSurcharge;
}

export interface ContractTerms {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: ContractTerms): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], terms: ContractTerms): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
  const policyModifiers = percentOf(policyModifierPercent(terms), basePremium);
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
