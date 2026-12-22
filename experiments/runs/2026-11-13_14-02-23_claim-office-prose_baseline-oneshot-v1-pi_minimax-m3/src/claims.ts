import { DamageInput, IncidentInput, Policy, PolicyItem } from './types.js';

export const DEDUCTIBLE = 100;
export const HIGH_ENCHANTMENT_LEVEL = 8;
export const ENCHANTED_REIMBURSEMENT_FACTOR = 0.5;
export const DRAGON_MATERIAL = 'dragon';

const EPSILON = 1e-9;

/** Rounds down in the MHPCO's favour: the office never pays out a fraction. */
export function floorMoney(value: number): number {
  return Math.floor(value + EPSILON);
}

export function findInsuredItem(policy: Policy, itemType: string): PolicyItem | undefined {
  return policy.items.find((item) => item.type === itemType);
}

export function isDragonMaterial(material: string): boolean {
  return material.toLowerCase().includes(DRAGON_MATERIAL);
}

export function reimbursementFor(policy: Policy, damage: DamageInput): number {
  const insured = findInsuredItem(policy, damage.itemType);
  if (insured === undefined) {
    return damage.amount;
  }
  if (isDragonMaterial(insured.material)) {
    return damage.amount;
  }
  if (insured.enchantment >= HIGH_ENCHANTMENT_LEVEL) {
    return floorMoney(damage.amount * ENCHANTED_REIMBURSEMENT_FACTOR);
  }
  return damage.amount;
}

export function coveredAmount(policy: Policy, incident: IncidentInput): number {
  return incident.damages.reduce((sum, damage) => sum + reimbursementFor(policy, damage), 0);
}

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

export function processClaim(policy: Policy, incident: IncidentInput): ClaimOutcome {
  const covered = coveredAmount(policy, incident);
  const payable = Math.max(0, covered - DEDUCTIBLE);
  const capLeft = Math.max(0, policy.cap - policy.paid);
  const payout = Math.min(payable, capLeft);
  policy.paid += payout;
  return { payout, remainingCap: Math.max(0, policy.cap - policy.paid) };
}
