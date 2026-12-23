export interface Damage {
  itemType: string;
  amount: number;
}

export function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative) {
    throw new Error(`damage amount must not be negative: ${negative.amount}`);
  }
}
