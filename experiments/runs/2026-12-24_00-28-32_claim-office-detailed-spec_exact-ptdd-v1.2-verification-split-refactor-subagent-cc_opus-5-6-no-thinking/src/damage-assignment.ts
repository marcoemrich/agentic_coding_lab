import type { Damage, Item } from "./scenario";

function countEarlierDamagesOfSameType(damages: Damage[], index: number): number {
  const { itemType } = damages[index];
  return damages.slice(0, index).filter((damage) => damage.itemType === itemType).length;
}

function assignedItem(insuredItems: Item[], damages: Damage[], index: number): Item | undefined {
  const { itemType } = damages[index];
  const insuredItemsOfType = insuredItems.filter((item) => item.type === itemType);
  return insuredItemsOfType.at(countEarlierDamagesOfSameType(damages, index));
}

export function damagedItem(insuredItems: Item[], damages: Damage[], index: number): Item {
  const item = assignedItem(insuredItems, damages, index);
  if (item === undefined) {
    throw new Error(`Damage not covered by the policy: ${damages[index].itemType}`);
  }
  return item;
}
