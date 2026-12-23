import type { Damage } from "./damage-coverage.js";

export function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find(({ amount }) => amount < 0);
  if (negative) {
    throw new Error(`Damage amount must not be negative: ${negative.amount}`);
  }
}
