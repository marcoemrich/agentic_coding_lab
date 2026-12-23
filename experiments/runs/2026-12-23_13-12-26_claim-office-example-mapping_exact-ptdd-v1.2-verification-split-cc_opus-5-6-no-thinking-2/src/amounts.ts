const PERCENT_DIVISOR = 100;

/** Multiplies before dividing, so fractions of a G stay exact until the final rounding. */
export function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT_DIVISOR;
}

export function sumOf<T>(entries: T[], amountOf: (entry: T) => number): number {
  return entries.reduce((sum, entry) => sum + amountOf(entry), 0);
}
