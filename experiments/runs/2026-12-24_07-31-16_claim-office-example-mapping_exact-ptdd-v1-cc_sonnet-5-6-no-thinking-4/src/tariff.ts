export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

// The MHPCO price list.
const PRICE_LIST: Record<string, { insuranceValue: number; basePremium: number }> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: { insuranceValue: 250, basePremium: 25 },
  moonstone: { insuranceValue: 250, basePremium: 25 },
};

const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function listed(type: string) {
  if (!Object.hasOwn(PRICE_LIST, type)) {
    throw new RangeError(`unknown item type: ${type}`);
  }
  return PRICE_LIST[type];
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + listed(item.type).insuranceValue, 0);
}

export function groupPremium(type: string, count: number): number {
  const { basePremium } = listed(type);
  if (count === BLOCK_SIZE && COMPONENT_TYPES.includes(type)) {
    return BLOCK_PREMIUM;
  }
  return count * basePremium;
}

// "Alike" components are components of exactly the same type.
export function countAlike(items: Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return counts;
}

export function basePremium(items: Item[]): number {
  return [...countAlike(items)].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}
