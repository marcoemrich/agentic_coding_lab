import { CAP_MULTIPLIER } from './constants.js';
import { InsuredItem, Policy } from './types.js';

export const createPolicy = (items: InsuredItem[]): Policy => {
  const insuranceSum = items.reduce((sum, item) => sum + item.insuranceValue, 0);
  return {
    items,
    insuranceSum,
    remainingCap: insuranceSum * CAP_MULTIPLIER,
  };
};
