export type Item = {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
};

const blockSize = 3;
const blockPremium = 60;
const componentTypes = new Set(["rune", "moonstone"]);
const componentPrice = { basePremium: 25, insuranceValue: 250 };
const itemPrices: Record<string, { basePremium: number; insuranceValue: number }> = {
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  rune: componentPrice,
  moonstone: componentPrice,
};

export function itemPrice(type: string) {
  if (!Object.hasOwn(itemPrices, type)) throw new Error(`Unknown item type: ${type}`);
  return itemPrices[type];
}

export function itemBasePremium(item: Item, items: Item[]): number {
  const count = items.filter((other) => other.type === item.type).length;
  return componentTypes.has(item.type) && count === blockSize
    ? blockPremium / blockSize : itemPrice(item.type).basePremium;
}
