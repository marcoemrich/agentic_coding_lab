import type { Item } from "./item";
import { PRICE_LIST } from "./price-list";
import { roundPremiumInFavorOfMHPCO } from "./rounding";

export interface CustomerStanding {
  yearsWithMHPCO: number;
  hasEarlierContract: boolean;
}

const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const COMPONENTS = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const CURSE_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const PERCENT = 100;
const PROCESSING_FEE = 5;

const percentOf = (amount: number, percent: number) => (amount * percent) / PERCENT;

function rejectUnknownItems(items: Item[]): void {
  const unknownItem = items.find((item) => !Object.hasOwn(PRICE_LIST, item.type));
  if (unknownItem) throw new Error(`Unknown item type: ${unknownItem.type}`);
}

const isBuildingBlock = (type: string, count: number) => COMPONENTS.includes(type) && count === BLOCK_SIZE;

function basePremiumOf(items: Item[]): number {
  return Object.entries(PRICE_LIST).reduce((sum, [type, { basePremium }]) => {
    const count = items.filter((item) => item.type === type).length;
    return sum + (isBuildingBlock(type, count) ? BLOCK_PREMIUM : count * basePremium);
  }, 0);
}

function riskSurchargeOf(item: Item): number {
  const cursePercent = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const enchantmentPercent =
    (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return percentOf(PRICE_LIST[item.type].basePremium, cursePercent + enchantmentPercent);
}

function policyModifierPercent(standing: CustomerStanding): number {
  const loyaltyPercent = standing.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpPercent = standing.hasEarlierContract ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_SURCHARGE_PERCENT - loyaltyPercent - followUpPercent;
}

export function premiumFor(items: Item[], standing: CustomerStanding): number {
  rejectUnknownItems(items);
  const basePremium = basePremiumOf(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurchargeOf(item), 0);
  const policyModifiers = percentOf(basePremium, policyModifierPercent(standing));
  return roundPremiumInFavorOfMHPCO(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
