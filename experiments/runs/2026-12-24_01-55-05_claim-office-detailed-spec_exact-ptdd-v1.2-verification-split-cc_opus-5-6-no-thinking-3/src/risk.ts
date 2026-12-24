import { catalogueEntry } from "./catalogue.js";
import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";

const CURSED_PERCENT = 50;
const RISKY_ENCHANTMENT = 5;
const ENCHANTED_PERCENT = 30;

export function riskSurcharge(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantedPercent = (item.enchantment ?? 0) >= RISKY_ENCHANTMENT ? ENCHANTED_PERCENT : 0;
  return percentOf(catalogueEntry(item.type).basePremium, cursedPercent + enchantedPercent);
}
