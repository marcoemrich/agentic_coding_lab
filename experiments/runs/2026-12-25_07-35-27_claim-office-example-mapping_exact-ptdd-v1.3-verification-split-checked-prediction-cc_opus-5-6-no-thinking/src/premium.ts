import { COMPONENT, priceListEntry } from "./price-list.js";
import type { Customer, Item } from "./scenario.js";
import { sumOf } from "./sum-of.js";

const PROCESSING_FEE = 5;
const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const FIRST_INSURANCE_PERCENT = 10;
const WHOLE_PERCENT = 100;

const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function percentOf(amount: number, percent: number): number {
  return (amount * percent) / WHOLE_PERCENT;
}

function formsBlock(items: Item[], componentType: string): boolean {
  return items.filter((item) => item.type === componentType).length === BLOCK_SIZE;
}

function blockDiscount(items: Item[]): number {
  const blocks = COMPONENT_TYPES.filter((type) => formsBlock(items, type));
  return blocks.length * (BLOCK_SIZE * COMPONENT.basePremium - BLOCK_BASE_PREMIUM);
}

function policyBasePremium(items: Item[]): number {
  const listPremium = sumOf(items, (item) => priceListEntry(item.type).basePremium);
  return listPremium - blockDiscount(items);
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT;
}

function itemSurcharge(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(priceListEntry(item.type).basePremium, cursedPercent + enchantmentPercent);
}

function policyWidePercent(customer: Customer, isFollowUp: boolean): number {
  const loyaltyPercent = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpPercent = isFollowUp ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyPercent - followUpPercent;
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const itemSurcharges = sumOf(items, itemSurcharge);
  const policyModifiers = percentOf(basePremium, policyWidePercent(customer, isFollowUp));
  return Math.ceil(basePremium + itemSurcharges + policyModifiers + PROCESSING_FEE);
}
