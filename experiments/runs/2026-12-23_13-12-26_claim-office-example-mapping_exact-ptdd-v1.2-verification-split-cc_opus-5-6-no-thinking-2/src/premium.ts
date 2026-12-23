import { percentOf, sumOf } from "./amounts.js";
import { priceListEntry, type Item } from "./price-list.js";

export interface Customer {
  yearsWithMHPCO: number;
}

const PROCESSING_FEE = 5;
const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_THRESHOLD_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

/** Premiums are rounded in the MHPCO's favor: up. */
function roundPremium(amount: number): number {
  return Math.ceil(amount);
}

/** Exactly three alike components are offered at a special block premium. */
function blockDiscount(items: Item[], componentType: string): number {
  const count = items.filter((item) => item.type === componentType).length;
  const listPremium = BLOCK_SIZE * priceListEntry(componentType).basePremium;
  return count === BLOCK_SIZE ? listPremium - BLOCK_PREMIUM : 0;
}

function policyBasePremium(items: Item[]): number {
  return (
    sumOf(items, (item) => priceListEntry(item.type).basePremium) -
    sumOf(COMPONENT_TYPES, (type) => blockDiscount(items, type))
  );
}

/** Item-specific: applies to the base premium of the affected item only. */
function riskSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_PERCENT : 0;
  const enchantmentPercent =
    (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(priceListEntry(item.type).basePremium, cursePercent + enchantmentPercent);
}

/** Policy-wide: applies to the policy base premium, before risk surcharges. */
function policyModifierPercent(customer: Customer, isFollowUp: boolean): number {
  const loyaltyDiscount =
    customer.yearsWithMHPCO >= LOYALTY_THRESHOLD_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = sumOf(items, riskSurcharge);
  const policyModifiers = percentOf(basePremium, policyModifierPercent(customer, isFollowUp));
  return roundPremium(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
