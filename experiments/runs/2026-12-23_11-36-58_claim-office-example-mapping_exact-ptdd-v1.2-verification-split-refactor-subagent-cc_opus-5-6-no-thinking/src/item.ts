export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

const UNENCHANTED_LEVEL = 0;

export function enchantmentLevel(item: Item): number {
  return item.enchantment ?? UNENCHANTED_LEVEL;
}
