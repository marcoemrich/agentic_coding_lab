import { hasEnchantmentOfAtLeast } from "./enchantment";
import { itemBasePremium } from "./item-tariff";
import { percentageOf } from "./percentage";
import type { Item } from "./scenario";

const CURSED_SURCHARGE_PERCENT = 50;
const SURCHARGED_ENCHANTMENT_LEVEL = 5;
const ENCHANTMENT_SURCHARGE_PERCENT = 30;

function cursedSurcharge(item: Item): number {
  return item.cursed ? percentageOf(itemBasePremium(item), CURSED_SURCHARGE_PERCENT) : 0;
}

function enchantmentSurcharge(item: Item): number {
  return hasEnchantmentOfAtLeast(item, SURCHARGED_ENCHANTMENT_LEVEL)
    ? percentageOf(itemBasePremium(item), ENCHANTMENT_SURCHARGE_PERCENT)
    : 0;
}

export function totalItemSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + cursedSurcharge(item) + enchantmentSurcharge(item), 0);
}
