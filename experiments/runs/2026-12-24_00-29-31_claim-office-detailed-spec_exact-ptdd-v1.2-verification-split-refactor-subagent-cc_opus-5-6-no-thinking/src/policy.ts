import { policyCap } from "./policy-cap.js";
import type { Item } from "./scenario.js";

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function createPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export interface PolicyPayout {
  payout: number;
  policy: Policy;
}

export function drawOnCap(policy: Policy, reimbursement: number): PolicyPayout {
  const payout = Math.min(reimbursement, policy.remainingCap);
  return { payout, policy: { ...policy, remainingCap: policy.remainingCap - payout } };
}
