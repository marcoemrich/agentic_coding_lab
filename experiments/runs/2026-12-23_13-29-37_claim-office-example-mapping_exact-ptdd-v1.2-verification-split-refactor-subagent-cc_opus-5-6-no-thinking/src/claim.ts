import { rejectNegativeAmounts, type Damage } from "./damage.js";
import { matchDamagesToInsuredItems } from "./damage-matching.js";
import { damagePayout } from "./damage-payout.js";
import { payOutWithinCap, type Policy } from "./policy.js";

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export function settleClaim(policy: Policy, incident: Incident): ClaimResult {
  rejectNegativeAmounts(incident.damages);
  const matchedDamages = matchDamagesToInsuredItems(incident.damages, policy.items);
  const exactPayout = matchedDamages.reduce((sum, matched) => sum + damagePayout(matched), 0);
  const payout = payOutWithinCap(policy, roundPayoutInFavorOfMHPCO(exactPayout));
  return { payout, remainingCap: policy.remainingCap };
}

function roundPayoutInFavorOfMHPCO(payout: number): number {
  return Math.floor(payout);
}
