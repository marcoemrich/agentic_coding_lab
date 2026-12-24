import { termsFor } from './catalog';
import type { Damage, Item } from './scenario';

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_DIVISOR = 2;

export interface Policy {
  readonly items: readonly Item[];
  readonly remainingCap: number;
}

export interface Settlement {
  payout: number;
  policy: Policy;
}

export function openPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, { type }) => sum + termsFor(type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

// Dragon material needs no rule of its own: it is fully reimbursed like any
// other item, and the reduced rate takes precedence over it.
function reimbursement({ enchantment }: Item, amount: number): number {
  const isReduced = enchantment !== undefined && enchantment >= REDUCED_REIMBURSEMENT_LEVEL;
  const covered = isReduced ? amount / REDUCED_REIMBURSEMENT_DIVISOR : amount;
  // A damage below the deductible pays nothing; it never reduces other reimbursements.
  return Math.max(0, covered - DEDUCTIBLE);
}

/**
 * Pairs every damage with a distinct insured item. Damages name only a type, so
 * several damages of one type are assigned to the items of that type in the
 * order in which the quote listed them.
 */
function matchItems(items: readonly Item[], damages: Damage[]): Item[] {
  const available = [...items];
  return damages.map(({ itemType }) => {
    const index = available.findIndex(({ type }) => type === itemType);
    if (index < 0) {
      throw new Error(`claim lists more damages of type "${itemType}" than the policy covers`);
    }
    return available.splice(index, 1)[0];
  });
}

export function settleClaim(policy: Policy, damages: Damage[]): Settlement {
  const total = matchItems(policy.items, damages).reduce(
    (sum, item, i) => sum + reimbursement(item, damages[i].amount),
    0,
  );
  const payout = Math.floor(Math.min(total, policy.remainingCap));
  return { payout, policy: { ...policy, remainingCap: policy.remainingCap - payout } };
}
