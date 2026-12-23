import type { Damage } from "./damage.js";
import type { Item } from "./item.js";

export interface MatchedDamage {
  damage: Damage;
  damagedItem: Item;
}

export function matchDamagesToInsuredItems(damages: Damage[], insuredItems: Item[]): MatchedDamage[] {
  const unmatchedItems = [...insuredItems];
  return damages.map((damage) => {
    const position = unmatchedItems.findIndex((item) => item.type === damage.itemType);
    if (position < 0) {
      throw new Error(`damaged item is not covered by the policy: ${damage.itemType}`);
    }
    const [damagedItem] = unmatchedItems.splice(position, 1);
    return { damage, damagedItem };
  });
}
