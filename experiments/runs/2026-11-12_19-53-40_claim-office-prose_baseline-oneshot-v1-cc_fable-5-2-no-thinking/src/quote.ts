import { Amount } from './amount';
import { COMPONENT_BLOCK, isComponentType, tariffFor, type ComponentType } from './price-list';
import type { Item } from './scenario';

const CURSED_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_DISCOUNT_PERCENT = 20;
const LOYALTY_YEARS = 2;
const INITIAL_ASSESSMENT_SURCHARGE_PERCENT = 10;
const FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT = 15;
const PROCESSING_FEE = 5;

export interface QuoteTerms {
  yearsWithMHPCO: number;
  /** Whether this is the customer's first insurance with the MHPCO. */
  firstInsurance: boolean;
}

/**
 * Risk surcharges are levied per item on its base premium; an item that is
 * both cursed and highly enchanted carries both (50 % + 30 % = 80 %).
 */
function riskSurchargePercent(item: Item): number {
  const cursed = item.cursed ? CURSED_SURCHARGE_PERCENT : 0;
  const highlyEnchanted = item.enchantment >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return cursed + highlyEnchanted;
}

function sum(amounts: Amount[]): Amount {
  return amounts.reduce((total, amount) => total.plus(amount), Amount.of(0));
}

/**
 * Premium for all components of one type. Every full group of three forms a
 * building block at the special base premium, shared equally by its members.
 * When risk surcharges differ, the riskiest components stay outside the
 * blocks - the allocation that favors the MHPCO and is independent of the
 * order in which the items were listed.
 */
function alikeComponentsPremium(components: Item[]): Amount {
  const baseInBlock = Amount.of(COMPONENT_BLOCK.basePremium, COMPONENT_BLOCK.size);
  const baseOutsideBlock = Amount.of(tariffFor(components[0].type).basePremium);
  const inBlocks = components.length - (components.length % COMPONENT_BLOCK.size);
  const surcharges = components.map(riskSurchargePercent).sort((a, b) => a - b);
  return sum(
    surcharges.map((surcharge, index) =>
      (index < inBlocks ? baseInBlock : baseOutsideBlock).increasedByPercent(surcharge),
    ),
  );
}

function componentsPremium(items: Item[]): Amount {
  const byType = new Map<ComponentType, Item[]>();
  for (const item of items) {
    if (isComponentType(item.type)) {
      byType.set(item.type, [...(byType.get(item.type) ?? []), item]);
    }
  }
  return sum([...byType.values()].map(alikeComponentsPremium));
}

function mainItemsPremium(items: Item[]): Amount {
  return sum(
    items
      .filter((item) => !isComponentType(item.type))
      .map((item) => Amount.of(tariffFor(item.type).basePremium).increasedByPercent(riskSurchargePercent(item))),
  );
}

/**
 * Total premium in G: the item premiums including risk surcharges, then the
 * customer modifiers applied one after the other, plus the processing fee,
 * rounded up to whole G.
 */
export function quotePremium(items: Item[], terms: QuoteTerms): number {
  let premium = mainItemsPremium(items).plus(componentsPremium(items));
  if (terms.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium = premium.reducedByPercent(LOYALTY_DISCOUNT_PERCENT);
  }
  premium = terms.firstInsurance
    ? premium.increasedByPercent(INITIAL_ASSESSMENT_SURCHARGE_PERCENT)
    : premium.reducedByPercent(FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT);
  return premium.plus(Amount.of(PROCESSING_FEE)).roundUp();
}
