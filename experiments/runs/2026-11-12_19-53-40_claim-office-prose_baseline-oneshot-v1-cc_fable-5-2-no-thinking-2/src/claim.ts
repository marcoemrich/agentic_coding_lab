import type { ClaimResult, Incident, Item } from './model';
import { insuranceSum } from './priceList';

const DEDUCTIBLE = 100;
const CAP_MULTIPLE = 2;
const REDUCED_ENCHANTMENT_LEVEL = 8;
const DRAGON_MATERIAL = 'dragon';

// Reimbursement rates are whole percentages of the damage amount.
const PERCENT = 100;
const FULL_RATE = 100;
const REDUCED_RATE = 50;
const NOT_INSURED_RATE = 0;

export interface Policy {
  items: readonly Item[];
  remainingCap: number;
}

export function issuePolicy(items: readonly Item[]): Policy {
  return { items, remainingCap: CAP_MULTIPLE * insuranceSum(items) };
}

// Dragon material takes precedence over the high-enchantment reduction;
// otherwise the dragon rule would never change anything.
function reimbursementRate(item: Item): number {
  if (item.material?.toLowerCase().includes(DRAGON_MATERIAL)) {
    return FULL_RATE;
  }
  return (item.enchantment ?? 0) >= REDUCED_ENCHANTMENT_LEVEL ? REDUCED_RATE : FULL_RATE;
}

// A damage names only an item type. If the policy holds several items of that
// type, the MHPCO settles at the lowest rate among them; damage to a type the
// policy does not cover is not reimbursed at all.
function rateFor(itemType: string, items: readonly Item[]): number {
  const rates = items.filter((item) => item.type === itemType).map(reimbursementRate);
  return rates.length === 0 ? NOT_INSURED_RATE : Math.min(...rates);
}

// The incident as a whole is one damage event: the deductible is taken once
// from the sum of its reimbursements, and only the final payout is rounded.
export function settleClaim(policy: Policy, incident: Incident): ClaimResult {
  const reimbursable = incident.damages.reduce(
    (sum, damage) => sum + damage.amount * rateFor(damage.itemType, policy.items),
    0,
  );
  const afterDeductible = Math.max(0, reimbursable - DEDUCTIBLE * PERCENT);
  const payout = Math.min(Math.floor(afterDeductible / PERCENT), policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
