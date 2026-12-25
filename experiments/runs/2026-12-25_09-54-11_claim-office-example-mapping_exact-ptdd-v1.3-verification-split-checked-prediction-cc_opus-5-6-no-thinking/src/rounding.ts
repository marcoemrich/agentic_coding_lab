export function roundPremiumInFavorOfMHPCO(premium: number): number {
  return Math.ceil(premium);
}

export function roundPayoutInFavorOfMHPCO(payout: number): number {
  return Math.floor(payout);
}
