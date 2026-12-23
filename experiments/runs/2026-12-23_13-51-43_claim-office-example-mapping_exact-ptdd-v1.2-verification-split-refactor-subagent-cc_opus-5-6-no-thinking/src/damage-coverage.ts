import type { Damage } from "./damage-reimbursement.js";
import type { Policy } from "./policy.js";
import type { Item } from "./price-list.js";

export interface CoveredDamage {
  damage: Damage;
  damagedItem: Item;
}

/** Matches each damage of one claim to an insured item; within the claim, an item covers at most one damage. */
export function matchDamagesToInsuredItems(policy: Policy, damages: Damage[]): CoveredDamage[] {
  const unmatchedItems = [...policy.insuredItems];
  return damages.map((damage) => {
    const index = unmatchedItems.findIndex((item) => item.type === damage.itemType);
    if (index < 0) {
      throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
    }
    const [damagedItem] = unmatchedItems.splice(index, 1);
    return { damage, damagedItem };
  });
}
