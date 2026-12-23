import type { Item } from "./item.js";
import { listingFor } from "./price-list.js";

const PROCESSING_FEE = 5;
const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const WHOLE_PERCENT = 100;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);

export type Customer = { yearsWithMHPCO: number };

function percentOf(percent: number, amount: number): number {
  return (percent * amount) / WHOLE_PERCENT;
}

function belongsToBlock(item: Item, items: Item[]): boolean {
  const alike = items.filter(({ type }) => type === item.type);
  return COMPONENT_TYPES.has(item.type) && alike.length === BLOCK_SIZE;
}

function basePremiumOf(item: Item, items: Item[]): number {
  return belongsToBlock(item, items)
    ? BLOCK_BASE_PREMIUM / BLOCK_SIZE
    : listingFor(item.type).basePremium;
}

function policyBasePremium(items: Item[]): number {
  return items.reduce((sum, item) => sum + basePremiumOf(item, items), 0);
}

function riskSurcharge(item: Item, items: Item[]): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantedPercent =
    (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(cursedPercent + enchantedPercent, basePremiumOf(item, items));
}

function policyWidePercent(customer: Customer, previousContracts: number): number {
  const loyaltyPercent = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUpPercent = previousContracts > 0 ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyPercent - followUpPercent;
}

export function premiumFor(items: Item[], customer: Customer, previousContracts: number): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item, items), 0);
  const policyWideModifiers = percentOf(
    policyWidePercent(customer, previousContracts),
    basePremium,
  );
  return Math.ceil(basePremium + riskSurcharges + policyWideModifiers + PROCESSING_FEE);
}
