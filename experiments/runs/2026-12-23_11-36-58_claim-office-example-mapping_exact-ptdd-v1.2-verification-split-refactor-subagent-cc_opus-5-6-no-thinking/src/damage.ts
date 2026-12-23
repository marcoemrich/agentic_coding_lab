export interface Damage {
  itemType: string;
  amount: number;
}

export function requireNonNegativeAmount({ itemType, amount }: Damage): void {
  if (amount < 0) {
    throw new Error(`Damage amount for ${itemType} must not be negative: ${amount}`);
  }
}
