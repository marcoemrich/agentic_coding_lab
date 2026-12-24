const WHOLE_PERCENT = 100;

export function percentOf(amount: number, percent: number): number {
  return (amount * percent) / WHOLE_PERCENT;
}

export function sum(amounts: number[]): number {
  return amounts.reduce((total, amount) => total + amount, 0);
}
