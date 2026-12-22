import { Customer, ItemInput } from './types.js';
import {
  INITIAL_ASSESSMENT_FACTOR,
  LOYALTY_FACTOR,
  LOYALTY_YEARS,
  PROCESSING_FEE,
  REPEAT_CONTRACT_FACTOR,
  basePremiums,
  premiumOfItem,
} from './pricing.js';

const EPSILON = 1e-9;

/** Rounds up in the MHPCO's favour: the office never gives away a fraction. */
export function ceilMoney(value: number): number {
  return Math.ceil(value - EPSILON);
}

export function loyaltyFactor(customer: Customer): number {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_FACTOR : 1;
}

/**
 * The first contract of a customer carries an initial assessment surcharge,
 * every further contract is rewarded with a small discount.
 */
export function contractFactor(contractIndex: number): number {
  return contractIndex === 0 ? INITIAL_ASSESSMENT_FACTOR : REPEAT_CONTRACT_FACTOR;
}

export function quotePremium(items: ItemInput[], customer: Customer, contractIndex: number): number {
  const bases = basePremiums(items);
  const raw = items.reduce((sum, item, index) => sum + premiumOfItem(item, bases[index]), 0);
  const adjusted = raw * loyaltyFactor(customer) * contractFactor(contractIndex);
  return ceilMoney(adjusted + PROCESSING_FEE);
}
