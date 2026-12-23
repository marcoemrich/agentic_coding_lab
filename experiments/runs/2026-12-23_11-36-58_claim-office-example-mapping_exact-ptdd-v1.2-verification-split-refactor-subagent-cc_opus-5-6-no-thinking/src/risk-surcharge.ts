import { enchantmentLevel, type Item } from "./item.js";
import { percentOf } from "./percent.js";
import { listedBasePremium } from "./price-list.js";

const CURSE_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;

function isHighlyEnchanted(item: Item): boolean {
  return enchantmentLevel(item) >= HIGH_ENCHANTMENT_LEVEL;
}

function itemRiskSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return percentOf(listedBasePremium(item.type), cursePercent + enchantmentPercent);
}

export function policyRiskSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
}
