import type { Item } from "./item.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface CoveredDamage {
  item: Item;
  amount: number;
}

export function matchDamagesToInsuredItems(insuredItems: Item[], damages: Damage[]): CoveredDamage[] {
  const undamagedItems = [...insuredItems];
  return damages.map(({ itemType, amount }) => ({
    item: takeFirstOfType(undamagedItems, itemType),
    amount,
  }));
}

function takeFirstOfType(undamagedItems: Item[], itemType: string): Item {
  const index = undamagedItems.findIndex(({ type }) => type === itemType);
  if (index < 0) {
    throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
  }
  return undamagedItems.splice(index, 1)[0];
}
