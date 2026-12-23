const WHOLE = 100;

export function percentOf(amount: number, percentage: number): number {
  return (amount * percentage) / WHOLE;
}
