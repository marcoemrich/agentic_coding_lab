const PERCENT = 100;

// Multiplies before dividing: a fractional rate could push an exact amount past the next whole G.
export function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT;
}
