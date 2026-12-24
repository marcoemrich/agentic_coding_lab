export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export function isEnchantedAtLeast(item: Item, level: number): boolean {
  return item.enchantment !== undefined && item.enchantment >= level;
}
