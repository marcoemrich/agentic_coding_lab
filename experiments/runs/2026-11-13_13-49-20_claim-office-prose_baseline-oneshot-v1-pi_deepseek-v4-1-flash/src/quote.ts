// Premium quoting.
//
// Reading of the MHPCO regulations where the prose leaves room:
// - Item-level risk surcharges (cursed, highly enchanted) apply to the base
//   premium of the affected item only.
// - Policy-wide modifiers (loyalty, initial assessment, follow-up contract)
//   apply to the policy base premium — the sum of all item base premiums —
//   and never to the item-level surcharges.
// - The initial assessment surcharge applies to every new item, so it is
//   charged on every quote. A follow-up contract additionally receives the
//   15 % follow-up discount, so a loyal customer's later quote combines the
//   loyalty discount, the initial assessment surcharge and the follow-up
//   discount.
// - A building block is exactly three alike (same type) components. Four or
//   more components of a type are all priced individually.
// - The processing fee is added after all percentages and is never discounted.
// - Only the final premium is rounded (up, in the MHPCO's favour).

import {
  add,
  ceil,
  fraction,
  multiply,
  percent,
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

interface PricingUnit {
  /** Base premium of the unit in G, before item-level risk surcharges. */
  readonly basePremium: number;
  /** Sum of the item-level risk surcharges of the unit in G. */
  readonly surcharges: Fraction;
}

function riskSurchargePercent(item: Item): number {
  const cursed = item.cursed ? CURSED_SURCHARGE_PERCENT : 0;
  const enchanted =
    (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
      ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT
      : 0;
  return cursed + enchanted;
}

function surchargeOf(baseShare: Fraction, item: Item): Fraction {
  return multiply(baseShare, percent(riskSurchargePercent(item)));
}

function groupByType(items: Item[]): Map<string, Item[]> {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    groups.set(item.type, [...(groups.get(item.type) ?? []), item]);
  }
  return groups;
}

function mainItemUnit(item: Item): PricingUnit {
  const basePremium = priceOf(item.type).basePremium;
  return { basePremium, surcharges: surchargeOf(fraction(basePremium), item) };
}

function componentUnit(group: Item[]): PricingUnit {
  const isBlock = group.length === COMPONENT_BLOCK.size;
  const basePremium = isBlock
    ? COMPONENT_BLOCK.basePremium
    : COMPONENT.basePremium * group.length;
  const baseShare = fraction(basePremium, group.length);
  return {
    basePremium,
    surcharges: sum(group.map((item) => surchargeOf(baseShare, item))),
  };
}

function pricingUnits(items: Item[]): PricingUnit[] {
  const mainItems = items.filter((item) => !isComponent(item.type));
  const components = items.filter((item) => isComponent(item.type));
  return [
    ...mainItems.map(mainItemUnit),
    ...[...groupByType(components).values()].map(componentUnit),
  ];
}

function contractPercent(context: QuoteContext): number {
  const loyalty =
    context.yearsWithMHPCO >= LOYALTY_YEARS ? -LOYALTY_DISCOUNT_PERCENT : 0;
  const followUp =
    context.previousContracts === 0 ? 0 : -FOLLOW_UP_DISCOUNT_PERCENT;
  return loyalty + INITIAL_ASSESSMENT_SURCHARGE_PERCENT + followUp;
}

export function quotePremium(items: Item[], context: QuoteContext): number {
  const units = pricingUnits(items);
  const basePremium = units.reduce((total, unit) => total + unit.basePremium, 0);
  const surcharges = sum(units.map((unit) => unit.surcharges));
  const policyModifier = multiply(
    fraction(basePremium),
    percent(contractPercent(context)),
  );
  const premium = add(add(fraction(basePremium), surcharges), policyModifier);
  return ceil(add(premium, fraction(PROCESSING_FEE)));
}
