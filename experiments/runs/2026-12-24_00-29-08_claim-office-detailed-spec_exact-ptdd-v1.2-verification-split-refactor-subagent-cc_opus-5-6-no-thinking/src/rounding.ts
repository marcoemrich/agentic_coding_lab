export function roundPremiumInOfficeFavor(premium: number): number {
  return Math.ceil(premium);
}

export function roundPayoutInOfficeFavor(payout: number): number {
  return Math.floor(payout);
}
