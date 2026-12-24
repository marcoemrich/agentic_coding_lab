import { lookUp, type Item } from './catalog';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;
const LOYALTY_MIN_YEARS = 2;
const RISKY_ENCHANTMENT = 5;

const PERCENT = 100;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const LOYALTY_PERCENT = 20;
const FIRST_INSURANCE_PERCENT = 10;
const FOLLOW_UP_PERCENT = 15;

export interface QuoteContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);

  let total = 0;
  for (const [type, count] of counts) {
    const { basePremium, isComponent } = lookUp(type);
    total += isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
  }
  return total;
}

function itemSurchargePercent(item: Item): number {
  const cursed = item.cursed ? CURSED_PERCENT : 0;
  const enchanted = (item.enchantment ?? 0) >= RISKY_ENCHANTMENT ? ENCHANTED_PERCENT : 0;
  return cursed + enchanted;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: QuoteContext): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_MIN_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

/** Sums in hundredths of a G, so that rounding up is not skewed by floating-point errors. */
export function calculatePremium(items: Item[], context: QuoteContext): number {
  let hundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(context));
  for (const item of items) {
    // A component inside a building block still has its individual base premium
    // as the basis for its own surcharges.
    hundredths += lookUp(item.type).basePremium * itemSurchargePercent(item);
  }
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
