import { Amount } from './amount';
import { tariffFor } from './price-list';
import type { Damage, Incident, Item } from './scenario';

const DEDUCTIBLE = 100;
const PAYOUT_CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL = 8;
const FULL_REIMBURSEMENT_PERCENT = 100;
const REDUCED_REIMBURSEMENT_PERCENT = 50;
const DRAGON_MATERIAL = 'dragon';

export interface Policy {
  items: readonly Item[];
  /** What the MHPCO will at most still pay out on this policy, in G. */
  remainingCap: number;
}

export interface ClaimSettlement {
  payout: number;
  remainingCap: number;
}

export function insuranceSum(items: readonly Item[]): number {
  return items.reduce((total, item) => total + tariffFor(item.type).insuranceValue, 0);
}

export function issuePolicy(items: readonly Item[]): Policy {
  return { items, remainingCap: PAYOUT_CAP_FACTOR * insuranceSum(items) };
}

function isDragonMaterial(material: string | undefined): boolean {
  return material !== undefined && material.toLowerCase().includes(DRAGON_MATERIAL);
}

/** Dragon material is always fully reimbursed, even at enchantment level 8 and above. */
function reimbursementPercent(item: Item): number {
  if (isDragonMaterial(item.material)) {
    return FULL_REIMBURSEMENT_PERCENT;
  }
  return item.enchantment >= REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_PERCENT
    : FULL_REIMBURSEMENT_PERCENT;
}

/**
 * A damage names only an item type. Types the policy does not cover are not
 * reimbursed; if the policy covers several items of the type, the MHPCO
 * assumes the one with the lowest reimbursement.
 */
function reimbursement(damage: Damage, policy: Policy): Amount {
  const percents = policy.items.filter((item) => item.type === damage.itemType).map(reimbursementPercent);
  const percent = percents.length === 0 ? 0 : Math.min(...percents);
  return Amount.of(damage.amount).percent(percent);
}

/**
 * Settles one damage event: the reimbursements of all damages, less the
 * deductible (once per event), rounded down to whole G and limited to what
 * is left of the policy's cap.
 */
export function settleClaim(policy: Policy, incident: Incident): ClaimSettlement {
  const reimbursable = incident.damages
    .map((damage) => reimbursement(damage, policy))
    .reduce((total, amount) => total.plus(amount), Amount.of(0));
  const afterDeductible = Math.max(0, reimbursable.minus(Amount.of(DEDUCTIBLE)).roundDown());
  const payout = Math.min(afterDeductible, policy.remainingCap);
  return { payout, remainingCap: policy.remainingCap - payout };
}
