import { itemTerms } from "./item-catalogue";
import { percentOf } from "./percentage";
import type { Item } from "./scenario";

const CURSED_SURCHARGE_PERCENT = 50;
const ENCHANTMENT_SURCHARGE_PERCENT = 30;
const ENCHANTMENT_SURCHARGE_MIN_LEVEL = 5;

export function itemRiskSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + riskSurcharge(item), 0);
}

function riskSurcharge(item: Item): number {
  return percentOf(itemTerms(item.type).basePremium, riskSurchargePercent(item));
}

function riskSurchargePercent({ enchantment = 0, cursed = false }: Item): number {
  const cursedPercent = cursed ? CURSED_SURCHARGE_PERCENT : 0;
  const enchantmentPercent = enchantment >= ENCHANTMENT_SURCHARGE_MIN_LEVEL ? ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return cursedPercent + enchantmentPercent;
}
