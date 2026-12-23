import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";
import { itemBasePremium } from "./price-list.js";

const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;

export function itemRiskSurcharge(item: Item): number {
  return curseSurcharge(item) + highEnchantmentSurcharge(item);
}

function curseSurcharge(item: Item): number {
  return item.cursed ? percentOf(itemBasePremium(item), CURSE_PERCENT) : 0;
}

function highEnchantmentSurcharge(item: Item): number {
  return isHighlyEnchanted(item) ? percentOf(itemBasePremium(item), HIGH_ENCHANTMENT_PERCENT) : 0;
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD;
}
