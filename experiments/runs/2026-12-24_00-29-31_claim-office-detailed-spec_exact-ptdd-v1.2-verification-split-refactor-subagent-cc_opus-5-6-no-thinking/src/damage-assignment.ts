import type { Damage, Item } from "./scenario.js";

export interface AssignedDamage {
  damage: Damage;
  item: Item;
}

// The nth damage of a type concerns the nth insured item of that type.
export function assignDamages(damages: Damage[], insuredItems: Item[]): AssignedDamage[] {
  const undamagedItems = [...insuredItems];
  return damages.map((damage) => {
    const index = undamagedItems.findIndex((item) => item.type === damage.itemType);
    if (index < 0) {
      throw new Error(`claim lists more damages of type "${damage.itemType}" than the policy covers`);
    }
    const [item] = undamagedItems.splice(index, 1);
    return { damage, item };
  });
}
