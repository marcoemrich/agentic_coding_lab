import { isEnchantedAtLeast, tariffOf, type Item } from "./items.js";
import { percentOf } from "./percent.js";

const CURSED_SURCHARGE_PERCENT = 50;
const ENCHANTED_SURCHARGE_PERCENT = 30;
const RISKY_ENCHANTMENT_LEVEL = 5;

export function riskSurchargeOf(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_SURCHARGE_PERCENT : 0;
  const enchantedPercent = isEnchantedAtLeast(item, RISKY_ENCHANTMENT_LEVEL) ? ENCHANTED_SURCHARGE_PERCENT : 0;
  return percentOf(cursedPercent + enchantedPercent, tariffOf(item).basePremium);
}
