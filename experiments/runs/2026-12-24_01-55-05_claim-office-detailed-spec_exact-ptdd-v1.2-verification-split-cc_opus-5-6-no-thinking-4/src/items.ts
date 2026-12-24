export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export const COMPONENT_TYPES = ["rune", "moonstone"];

interface Tariff {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: 25 };

const TARIFFS = new Map<string, Tariff>([
  ["sword", { insuranceValue: 1000, basePremium: 100 }],
  ["amulet", { insuranceValue: 600, basePremium: 60 }],
  ["staff", { insuranceValue: 800, basePremium: 80 }],
  ["potion", { insuranceValue: 400, basePremium: 40 }],
  ["rune", COMPONENT_TARIFF],
  ["moonstone", COMPONENT_TARIFF],
]);

export function tariffOf(item: Item): Tariff {
  const tariff = TARIFFS.get(item.type);
  if (tariff === undefined) throw new Error(`unknown item type: ${item.type}`);
  return tariff;
}

/** An item without an enchantment level meets no enchantment condition. */
export function isEnchantedAtLeast(item: Item, level: number): boolean {
  return item.enchantment !== undefined && item.enchantment >= level;
}
