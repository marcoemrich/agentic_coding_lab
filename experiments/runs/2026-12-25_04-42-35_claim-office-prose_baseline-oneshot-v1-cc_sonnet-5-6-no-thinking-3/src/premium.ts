import { Item, lookup } from './catalog';

const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTED_SURCHARGE = 30;
const ENCHANTED_FROM_LEVEL = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_FROM_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

export interface Contract {
  yearsWithMHPCO: number;
  isFirst: boolean;
}

function riskPercent(item: Item): number {
  const cursed = item.cursed ? CURSED_SURCHARGE : 0;
  const enchanted = (item.enchantment ?? 0) >= ENCHANTED_FROM_LEVEL ? ENCHANTED_SURCHARGE : 0;
  return cursed + enchanted;
}

/**
 * Base premium per item. Every full group of alike components shares the block price.
 * The riskiest components are left outside the blocks (in the MHPCO's favor).
 */
function basePremiums(items: Item[]): number[] {
  const bases = items.map((item) => lookup(item.type).basePremium);
  const componentTypes = new Set(items.map((i) => i.type).filter((t) => lookup(t).component));
  for (const type of componentTypes) {
    const alike = [...items.keys()]
      .filter((i) => items[i].type === type)
      .sort((a, b) => riskPercent(items[a]) - riskPercent(items[b]));
    const inBlocks = alike.length - (alike.length % BLOCK_SIZE);
    alike.slice(0, inBlocks).forEach((i) => (bases[i] = BLOCK_PREMIUM / BLOCK_SIZE));
  }
  return bases;
}

function policyPercent({ yearsWithMHPCO, isFirst }: Contract): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_FROM_YEARS ? LOYALTY_DISCOUNT : 0;
  const history = isFirst ? FIRST_INSURANCE_SURCHARGE : -FOLLOW_UP_DISCOUNT;
  return history - loyalty;
}

export function quotePremium(items: Item[], contract: Contract): number {
  const bases = basePremiums(items);
  // Integer arithmetic (hundredths of G) so that rounding up is exact.
  const subtotal = items.reduce((sum, item, i) => sum + bases[i] * (PERCENT + riskPercent(item)), 0);
  const adjusted = subtotal * (PERCENT + policyPercent(contract));
  return Math.ceil(adjusted / (PERCENT * PERCENT)) + PROCESSING_FEE;
}
