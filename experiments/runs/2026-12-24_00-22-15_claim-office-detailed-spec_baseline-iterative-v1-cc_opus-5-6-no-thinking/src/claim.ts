import { CATALOG, type Item } from "./catalog.js";
import { InvalidInputError, type Damage } from "./scenario.js";

export interface Policy {
  readonly items: readonly Item[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, { type }) => sum + CATALOG[type].insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

// Dragon material needs no case of its own: it is reimbursed in full like any
// ordinary item, and the 50 % clause takes precedence over it.
function reimbursementRate({ enchantment }: Item): number {
  return enchantment !== undefined && enchantment >= REDUCED_REIMBURSEMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_RATE
    : 1;
}

function reimbursement(item: Item, amount: number): number {
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

// A damage names only an item type, so the n-th damage of a type is assigned
// to the n-th item of that type in the order of the quote.
function assignItems(policy: Policy, damages: Damage[]): Item[] {
  const available = [...policy.items];
  return damages.map(({ itemType }) => {
    const index = available.findIndex(({ type }) => type === itemType);
    if (index < 0) {
      throw new InvalidInputError(
        `claim lists more damages of type "${itemType}" than the policy covers`,
      );
    }
    return available.splice(index, 1)[0];
  });
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const items = assignItems(policy, damages);
  const total = damages.reduce(
    (sum, { amount }, index) => sum + reimbursement(items[index], amount),
    0,
  );
  const payout = Math.floor(Math.min(total, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
