import { InvalidInputError } from "./invalid-input-error.js";
import type { Item } from "./item.js";
import { reimbursement } from "./reimbursement.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export function totalReimbursement(insuredItems: Item[], damages: Damage[]): number {
  rejectNegativeAmounts(damages);
  const undamaged = [...insuredItems];
  return damages
    .map((damage) => reimbursement(takeDamagedItem(undamaged, damage.itemType), damage.amount))
    .reduce((sum, amount) => sum + amount, 0);
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative) throw new InvalidInputError(`negative damage amount: ${negative.amount}`);
}

// A damage names only an item type, so damages are assigned to the insured
// items of that type in quote order.
function takeDamagedItem(undamaged: Item[], itemType: string): Item {
  const index = undamaged.findIndex((item) => item.type === itemType);
  if (index === -1) throw new InvalidInputError(`damage not covered by the policy: ${itemType}`);
  const [item] = undamaged.splice(index, 1);
  return item;
}
