import type { Item } from "./scenario";

export function hasEnchantmentOfAtLeast(item: Item, level: number): boolean {
  return item.enchantment !== undefined && item.enchantment >= level;
}
