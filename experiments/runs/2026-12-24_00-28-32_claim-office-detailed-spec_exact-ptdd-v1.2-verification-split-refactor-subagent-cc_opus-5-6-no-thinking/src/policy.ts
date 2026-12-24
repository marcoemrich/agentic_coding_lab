import { policyCap } from "./policy-cap";
import type { Item } from "./scenario";

export interface Policy {
  readonly insuredItems: Item[];
  remainingCap: number;
}

export function createPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export function drawFromRemainingCap(policy: Policy, amount: number): number {
  const drawnAmount = Math.min(amount, policy.remainingCap);
  policy.remainingCap -= drawnAmount;
  return drawnAmount;
}
