// Final amounts are rounded to whole G in the MHPCO's favor.
export const roundPremium = (amount: number): number => Math.ceil(amount);
export const roundPayout = (amount: number): number => Math.floor(amount);
