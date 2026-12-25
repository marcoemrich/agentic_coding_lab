import type { Item } from "./item.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface AssignedDamage {
  amount: number;
  damagedItem: Item;
}

function rejectUncoveredDamage(itemType: string): never {
  throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
}

function takeFirstOfType(itemType: string, undamagedItems: Item[]): Item | undefined {
  const index = undamagedItems.findIndex((item) => item.type === itemType);
  return index < 0 ? undefined : undamagedItems.splice(index, 1)[0];
}

export function assignDamagesInListedOrder(damages: Damage[], insuredItems: Item[]): AssignedDamage[] {
  const undamagedItems = [...insuredItems];
  return damages.map(({ itemType, amount }) => ({
    amount,
    damagedItem: takeFirstOfType(itemType, undamagedItems) ?? rejectUncoveredDamage(itemType),
  }));
}
