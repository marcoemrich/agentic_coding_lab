import type { Damage } from "./damage.js";
import type { Item } from "./item.js";

export interface MatchedDamage {
  damage: Damage;
  damagedItem: Item;
}

export function matchDamagesToItems(damages: Damage[], insuredItems: Item[]): MatchedDamage[] {
  return damages.map((damage, index) => ({
    damage,
    damagedItem: coveredItem(
      insuredItems,
      damage.itemType,
      countDamagesOfType(damages.slice(0, index), damage.itemType),
    ),
  }));
}

function countDamagesOfType(damages: Damage[], itemType: string): number {
  return damages.filter((damage) => damage.itemType === itemType).length;
}

function coveredItem(insuredItems: Item[], itemType: string, alreadyDamaged: number): Item {
  const itemsOfType = insuredItems.filter((item) => item.type === itemType);
  if (alreadyDamaged >= itemsOfType.length) {
    throw new Error(`Damage not covered by the policy: ${itemType}`);
  }
  return itemsOfType[alreadyDamaged];
}
