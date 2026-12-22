// Premium quoting.
//
// Where the MHPCO regulations leave room for interpretation, this module
// reads them as follows:
// - Modifiers compound: each surcharge or discount applies to the premium as
//   it stands after the modifiers before it.
// - Risk surcharges (cursed, highly enchanted) apply to the premium of the
//   affected item only; loyalty, initial assessment and follow-up modifiers
//   apply to the whole contract.
// - The first quote of a scenario is the customer's first insurance; every
//   later quote is a follow-up contract. Loyalty is judged independently by
//   yearsWithMHPCO, so a loyal customer's first insurance gets both the
//   loyalty discount and the initial assessment surcharge.
// - Components are "alike" when they have the same type. Every member of a
//   building block carries an equal share of the block premium, and risk
//   surcharges apply to that share. When a type has more components than fit
//   into blocks, the riskiest ones stay outside (in the MHPCO's favor).
// - The processing fee is added after all percentages and is never discounted.
// - Only the final premium is rounded (up, in the MHPCO's favor).

import {
  ONE,
  ceil,
  compare,
  fraction,
  multiply,
  percent,
  subtract,
  add,
  sum,
  type Fraction,
} from './fraction';
import { COMPONENT, COMPONENT_BLOCK, isComponent, priceOf } from './price-list';
import type { Item } from './types';

const CURSED_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const INITIAL_ASSESSMENT_SURCHARGE_PERCENT = 10;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const PROCESSING_FEE = 5;

export interface QuoteContext {
  yearsWithMHPCO: number;
  /** Number of contracts the customer has concluded before this quote. */
  previousContracts: number;
}

function surcharge(percentage: number): Fraction {
  return add(ONE, percent(percentage));
}

function discount(percentage: number): Fraction {
  return subtract(ONE, percent(percentage));
}

function riskFactor(item: Item): Fraction {
  const cursed = item.cursed ? surcharge(CURSED_SURCHARGE_PERCENT) : ONE;
  const enchanted =
    item.enchantment >= HIGH_ENCHANTMENT_LEVEL
      ? surcharge(HIGH_ENCHANTMENT_SURCHARGE_PERCENT)
      : ONE;
  return multiply(cursed, enchanted);
}

function mainItemPremium(item: Item): Fraction {
  return multiply(fraction(priceOf(item.type).basePremium), riskFactor(item));
}

function alikeComponentsPremium(components: Item[]): Fraction {
  const riskFactors = components.map(riskFactor).sort(compare);
  const inBlocks = riskFactors.length - (riskFactors.length % COMPONENT_BLOCK.size);
  const blockShare = fraction(COMPONENT_BLOCK.basePremium, COMPONENT_BLOCK.size);
  const single = fraction(COMPONENT.basePremium);
  return sum(
    riskFactors.map((factor, index) => multiply(index < inBlocks ? blockShare : single, factor)),
  );
}

function groupByType(items: Item[]): Item[][] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    groups.set(item.type, [...(groups.get(item.type) ?? []), item]);
  }
  return [...groups.values()];
}

function itemsPremium(items: Item[]): Fraction {
  const mainItems = items.filter((item) => !isComponent(item.type));
  const components = items.filter((item) => isComponent(item.type));
  return sum([
    ...mainItems.map(mainItemPremium),
    ...groupByType(components).map(alikeComponentsPremium),
  ]);
}

function contractFactor(context: QuoteContext): Fraction {
  const loyalty =
    context.yearsWithMHPCO >= LOYALTY_YEARS ? discount(LOYALTY_DISCOUNT_PERCENT) : ONE;
  const contract =
    context.previousContracts === 0
      ? surcharge(INITIAL_ASSESSMENT_SURCHARGE_PERCENT)
      : discount(FOLLOW_UP_DISCOUNT_PERCENT);
  return multiply(loyalty, contract);
}

export function quotePremium(items: Item[], context: QuoteContext): number {
  const premium = multiply(itemsPremium(items), contractFactor(context));
  return ceil(add(premium, fraction(PROCESSING_FEE)));
}
