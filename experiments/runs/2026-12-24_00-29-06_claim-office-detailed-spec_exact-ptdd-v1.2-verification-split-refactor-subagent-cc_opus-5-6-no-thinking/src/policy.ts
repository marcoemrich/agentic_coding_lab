import { INSURANCE_VALUES } from "./items.js";
import type { Item } from "./scenario.js";

const CAP_MULTIPLE = 2;

export interface Policy {
  coveredItems: Item[];
  remainingCap: number;
}

export function createPolicy(coveredItems: Item[]): Policy {
  return { coveredItems, remainingCap: policyCap(coveredItems) };
}

export function drawFromCap(policy: Policy, requested: number): number {
  const drawn = Math.min(requested, policy.remainingCap);
  policy.remainingCap -= drawn;
  return drawn;
}

function policyCap(coveredItems: Item[]): number {
  return CAP_MULTIPLE * insuranceSum(coveredItems);
}

function insuranceSum(coveredItems: Item[]): number {
  return coveredItems.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}
