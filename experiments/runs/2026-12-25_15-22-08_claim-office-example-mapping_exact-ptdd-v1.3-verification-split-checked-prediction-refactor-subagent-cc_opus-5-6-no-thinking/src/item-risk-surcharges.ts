import { itemBasePremium } from "./base-premium.js";
import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";

const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;

function cursedSurcharge(item: Item): number {
  return item.cursed ? percentOf(itemBasePremium(item), CURSED_PERCENT) : 0;
}

function highEnchantmentSurcharge(item: Item): number {
  const isHighlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
  return isHighlyEnchanted ? percentOf(itemBasePremium(item), HIGH_ENCHANTMENT_PERCENT) : 0;
}

function riskSurcharge(item: Item): number {
  return cursedSurcharge(item) + highEnchantmentSurcharge(item);
}

export function itemRiskSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + riskSurcharge(item), 0);
}
