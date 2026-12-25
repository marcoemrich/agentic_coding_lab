import { Item, lookup } from './catalog';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;
const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTED_SURCHARGE = 30;
const ENCHANTED_FROM_LEVEL = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_FROM_YEARS = 2;
const FIRST_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;

export interface ContractContext {
  yearsWithMHPCO: number;
  isFirstContract: boolean;
}

/** Sum of list premiums, with every full block of alike components discounted. */
function basePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);

  let total = 0;
  for (const [type, count] of counts) {
    const entry = lookup(type);
    const blocks = entry.component ? Math.floor(count / BLOCK_SIZE) : 0;
    total += blocks * BLOCK_PREMIUM + (count - blocks * BLOCK_SIZE) * entry.basePremium;
  }
  return total;
}

/** Item surcharges in hundredths of G, each based on that item's list premium. */
function riskSurcharge(item: Item): number {
  let percent = 0;
  if (item.cursed) percent += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= ENCHANTED_FROM_LEVEL) percent += ENCHANTED_SURCHARGE;
  return lookup(item.type).basePremium * percent;
}

function contractPercent({ yearsWithMHPCO, isFirstContract }: ContractContext): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_FROM_YEARS ? LOYALTY_DISCOUNT : 0;
  const history = isFirstContract ? FIRST_SURCHARGE : -FOLLOW_UP_DISCOUNT;
  return PERCENT + history - loyalty;
}

export function quotePremium(items: Item[], context: ContractContext): number {
  const surcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const subtotal = basePremium(items) * PERCENT + surcharges;
  // Integer arithmetic until the single final division; rounding up favours the MHPCO.
  const premium = Math.ceil((subtotal * contractPercent(context)) / (PERCENT * PERCENT));
  return premium + PROCESSING_FEE;
}
