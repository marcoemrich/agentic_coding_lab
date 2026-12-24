export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface ItemType {
  insuranceValue: number;
  basePremium: number;
  isComponent: boolean;
}

const COMPONENT: ItemType = { insuranceValue: 250, basePremium: 25, isComponent: true };

const ITEM_TYPES = new Map<string, ItemType>([
  ['sword', { insuranceValue: 1000, basePremium: 100, isComponent: false }],
  ['amulet', { insuranceValue: 600, basePremium: 60, isComponent: false }],
  ['staff', { insuranceValue: 800, basePremium: 80, isComponent: false }],
  ['potion', { insuranceValue: 400, basePremium: 40, isComponent: false }],
  ['rune', COMPONENT],
  ['moonstone', COMPONENT],
]);

export function lookUpItemType(type: string): ItemType {
  const itemType = ITEM_TYPES.get(type);
  if (!itemType) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return itemType;
}
