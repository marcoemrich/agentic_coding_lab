export interface Damage {
  itemType: string;
  amount: number;
}

export function rejectNegativeAmount(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Negative damage amount: ${damage.amount}`);
  }
}
