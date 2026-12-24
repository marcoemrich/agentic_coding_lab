import type { Damage, Item } from "./scenario";

export interface MatchedDamage {
  damage: Damage;
  damagedItem: Item;
}

export function matchDamagesToInsuredItems(insuredItems: Item[], damages: Damage[]): MatchedDamage[] {
  const undamagedItems = [...insuredItems];
  return damages.map((damage) => ({ damage, damagedItem: takeCoveringItem(undamagedItems, damage.itemType) }));
}

function takeCoveringItem(undamagedItems: Item[], itemType: string): Item {
  const index = undamagedItems.findIndex((item) => item.type === itemType);
  if (index === -1) {
    throw new Error(`Damage not covered by the policy: ${itemType}`);
  }
  return undamagedItems.splice(index, 1)[0];
}
