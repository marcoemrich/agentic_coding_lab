import type { Damage } from "./scenario";

export function rejectNegativeDamageAmounts(damages: Damage[]): void {
  damages.forEach(rejectNegativeAmount);
}

function rejectNegativeAmount({ itemType, amount }: Damage): void {
  if (amount < 0) {
    throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
  }
}
