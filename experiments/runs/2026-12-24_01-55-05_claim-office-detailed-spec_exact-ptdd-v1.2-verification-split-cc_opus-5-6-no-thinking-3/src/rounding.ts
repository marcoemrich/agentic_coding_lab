// Whole G amounts are always rounded in the MHPCO's favor.

export function roundPremium(amount: number): number {
  return Math.ceil(amount);
}

export function roundPayout(amount: number): number {
  return Math.floor(amount);
}
