const PERCENT = 100;

export function percentageOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT;
}
