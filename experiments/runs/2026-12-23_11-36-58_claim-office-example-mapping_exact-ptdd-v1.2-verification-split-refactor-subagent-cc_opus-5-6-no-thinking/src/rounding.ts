export function roundPremiumInMhpcoFavor(exactPremium: number): number {
  return Math.ceil(exactPremium);
}

export function roundPayoutInMhpcoFavor(exactPayout: number): number {
  return Math.floor(exactPayout);
}
