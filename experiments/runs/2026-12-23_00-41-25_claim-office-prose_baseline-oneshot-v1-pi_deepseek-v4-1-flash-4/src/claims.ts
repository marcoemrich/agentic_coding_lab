import {
  DEDUCTIBLE,
  DRAGON_MATERIAL_KEYWORD,
  HALF_FACTOR,
  HIGH_ENCHANTMENT_CLAIM_THRESHOLD,
} from './constants.js';
import { floorToWhole, Fraction, multiply, whole } from './fraction.js';
import { ClaimResult, DamageInput, InsuredItem, Policy } from './types.js';

const hasDragonMaterial = (item: InsuredItem): boolean =>
  item.material.toLowerCase().includes(DRAGON_MATERIAL_KEYWORD);

const coverageFactor = (item: InsuredItem | undefined): Fraction => {
  if (!item) return whole(1);
  if (hasDragonMaterial(item)) return whole(1);
  if (item.enchantment >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD) return HALF_FACTOR;
  return whole(1);
};

const findItem = (policy: Policy, itemType: string): InsuredItem | undefined =>
  policy.items.find((item) => item.type === itemType);

const damagePayout = (policy: Policy, damage: DamageInput): Fraction => {
  const item = findItem(policy, damage.itemType);
  return multiply(whole(damage.amount), coverageFactor(item));
};

export const processClaim = (policy: Policy, damages: DamageInput[]): ClaimResult => {
  let gross = whole(0);
  for (const damage of damages) {
    const covered = damagePayout(policy, damage);
    gross = { numerator: gross.numerator * covered.denominator + covered.numerator * gross.denominator, denominator: gross.denominator * covered.denominator };
  }
  const afterDeductible = Math.max(0, floorToWhole(gross) - DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
};
