/**
 * Final amounts are rounded to whole G in the MHPCO's favor;
 * intermediate amounts stay fractional.
 */
export const roundPremiumInMhpcoFavor = (premium: number): number => Math.ceil(premium);

export const roundPayoutInMhpcoFavor = (payout: number): number => Math.floor(payout);
