import type { Item } from "./item.js";
import { policyCap } from "./policy-cap.js";

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}
