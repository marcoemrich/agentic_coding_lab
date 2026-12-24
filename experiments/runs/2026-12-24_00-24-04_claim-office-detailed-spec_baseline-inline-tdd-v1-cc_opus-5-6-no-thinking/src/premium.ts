import { COMPONENT_TYPES, lookUp, type Item } from './catalog';

export interface CustomerStanding {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const PROCESSING_FEE = 5;
const INITIAL_ASSESSMENT_PERCENT = 10;
const PERCENT = 100;
const LOYALTY_PERCENT = 20;
const LOYAL_FROM_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_FROM_LEVEL = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

/** Difference between the block price and the individual prices for one component type. */
function blockAdjustment(items: Item[], type: string): number {
  const count = items.filter((item) => item.type === type).length;
  return count === BLOCK_SIZE ? BLOCK_PREMIUM - BLOCK_SIZE * lookUp(type).basePremium : 0;
}

function policyBasePremium(items: Item[]): number {
  const individual = items.reduce((sum, item) => sum + lookUp(item.type).basePremium, 0);
  return COMPONENT_TYPES.reduce((sum, type) => sum + blockAdjustment(items, type), individual);
}

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (
    (cursed ? CURSED_PERCENT : 0) + (enchantment >= ENCHANTED_FROM_LEVEL ? ENCHANTED_PERCENT : 0)
  );
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: CustomerStanding): number {
  return (
    INITIAL_ASSESSMENT_PERCENT -
    (yearsWithMHPCO >= LOYAL_FROM_YEARS ? LOYALTY_PERCENT : 0) -
    (isFollowUp ? FOLLOW_UP_PERCENT : 0)
  );
}

export function quotePremium(items: Item[], customer: CustomerStanding): number {
  const base = policyBasePremium(items);
  // Summed in hundredths of a G so that all amounts stay exact integers.
  const itemSurcharges = items.reduce(
    (sum, item) => sum + lookUp(item.type).basePremium * itemSurchargePercent(item),
    0,
  );
  const hundredths = base * (PERCENT + policyModifierPercent(customer)) + itemSurcharges;
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
