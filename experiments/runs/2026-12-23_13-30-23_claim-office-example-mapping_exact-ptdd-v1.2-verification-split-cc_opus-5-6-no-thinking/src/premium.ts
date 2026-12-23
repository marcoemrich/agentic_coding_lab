import { priceListEntry } from "./price-list.js";
import type { Item } from "./scenario.js";

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

const PROCESSING_FEE = 5;
const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_CONTRACT_PERCENT = 15;
const WHOLE_PERCENT = 100;

function belongsToBlock(item: Item, items: Item[]): boolean {
  const alikeCount = items.filter((other) => other.type === item.type).length;
  return COMPONENT_TYPES.has(item.type) && alikeCount === BLOCK_SIZE;
}

function itemBasePremium(item: Item, items: Item[]): number {
  return belongsToBlock(item, items) ? BLOCK_PREMIUM / BLOCK_SIZE : priceListEntry(item.type).basePremium;
}

function riskSurchargePercent(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantmentPercent = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_PERCENT : 0;
  return cursedPercent + enchantmentPercent;
}

function policyModifierPercent(history: CustomerHistory): number {
  const loyaltyPercent = history.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUpPercent = history.previousContracts > 0 ? FOLLOW_UP_CONTRACT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyPercent - followUpPercent;
}

function percentOf(percent: number, amount: number): number {
  return (amount * percent) / WHOLE_PERCENT;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
  const riskSurcharges = items.reduce(
    (sum, item) => sum + percentOf(riskSurchargePercent(item), itemBasePremium(item, items)),
    0,
  );
  const policyModifiers = percentOf(policyModifierPercent(history), basePremium);
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
