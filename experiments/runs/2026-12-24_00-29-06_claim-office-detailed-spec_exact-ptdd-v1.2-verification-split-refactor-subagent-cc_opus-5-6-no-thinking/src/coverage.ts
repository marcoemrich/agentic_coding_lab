import type { Damage, Item } from "./scenario.js";

export interface AssignedDamage {
  damage: Damage;
  damagedItem: Item;
}

export function assignDamagesInListedOrder(coveredItems: Item[], damages: Damage[]): AssignedDamage[] {
  const undamagedItems = [...coveredItems];
  return damages.map((damage) => {
    const position = undamagedItems.findIndex((item) => item.type === damage.itemType);
    if (position === -1) {
      throw new Error(`Damage not covered by the policy: ${damage.itemType}`);
    }
    const [damagedItem] = undamagedItems.splice(position, 1);
    return { damage, damagedItem };
  });
}
