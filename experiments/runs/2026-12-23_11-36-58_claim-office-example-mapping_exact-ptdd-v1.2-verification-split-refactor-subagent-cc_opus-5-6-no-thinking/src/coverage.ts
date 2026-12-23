import type { Damage } from "./damage.js";
import type { Item } from "./item.js";

function matchInsuredItem(insuredItems: Item[], damages: Damage[], damageIndex: number): Item | undefined {
  const { itemType } = damages[damageIndex];
  const earlierAlikeDamages = damages.slice(0, damageIndex).filter((damage) => damage.itemType === itemType).length;
  return insuredItems.filter((item) => item.type === itemType).at(earlierAlikeDamages);
}

export function requireCoveredItem(insuredItems: Item[], damages: Damage[], damageIndex: number): Item {
  const coveredItem = matchInsuredItem(insuredItems, damages, damageIndex);
  if (coveredItem === undefined) {
    throw new Error(`Damaged item is not covered by the policy: ${damages[damageIndex].itemType}`);
  }
  return coveredItem;
}
