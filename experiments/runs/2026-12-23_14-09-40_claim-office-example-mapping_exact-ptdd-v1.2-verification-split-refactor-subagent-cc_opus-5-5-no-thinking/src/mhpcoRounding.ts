/**
 * All amounts are rounded to whole G in the MHPCO's favor.
 * Only the final premium or payout is rounded; intermediate amounts stay fractional.
 */

/** The customer pays: round up. */
export function roundPremiumInMHPCOFavor(premium: number): number {
  return Math.ceil(premium);
}

/** The MHPCO pays: round down. */
export function roundPayoutInMHPCOFavor(payout: number): number {
  return Math.floor(payout);
}
