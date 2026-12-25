const PERCENT = 100;

export function percentOf(percent: number, amount: number): number {
  return (amount * percent) / PERCENT;
}
