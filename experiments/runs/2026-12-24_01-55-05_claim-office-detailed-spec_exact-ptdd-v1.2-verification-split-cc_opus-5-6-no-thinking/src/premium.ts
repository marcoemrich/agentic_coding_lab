import { termsOf, type Item } from "./catalogue.js";
import { percentOf } from "./percent.js";

const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
const CURSED_PERCENT = 50;
const RISKY_ENCHANTMENT = 5;
const RISKY_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;

function groupBasePremium(type: string, count: number): number {
  const { basePremium, isComponent } = termsOf(type);
  const isBuildingBlock = isComponent && count === BLOCK_SIZE;
  return isBuildingBlock ? BLOCK_BASE_PREMIUM : count * basePremium;
}

function countOfType(items: Item[], type: string): number {
  return items.filter((item) => item.type === type).length;
}

function policyBasePremium(items: Item[]): number {
  const types = [...new Set(items.map((item) => item.type))];
  return types.reduce((sum, type) => sum + groupBasePremium(type, countOfType(items, type)), 0);
}

function riskSurcharge(item: Item): number {
  const curse = item.cursed ? CURSED_PERCENT : 0;
  const enchantment = (item.enchantment ?? 0) >= RISKY_ENCHANTMENT ? RISKY_ENCHANTMENT_PERCENT : 0;
  return percentOf(termsOf(item.type).basePremium, curse + enchantment);
}

interface CustomerStanding {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: CustomerStanding): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], standing: CustomerStanding): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyModifiers = percentOf(basePremium, policyModifierPercent(standing));
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
