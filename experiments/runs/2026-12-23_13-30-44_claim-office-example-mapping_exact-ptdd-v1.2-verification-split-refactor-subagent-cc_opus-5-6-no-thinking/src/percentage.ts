const HUNDRED_PERCENT = 100;

// Whole-number percentages, divided last, keep fraction drift out of the final rounding.
export function percentOf(amount: number, percent: number): number {
  return (amount * percent) / HUNDRED_PERCENT;
}
