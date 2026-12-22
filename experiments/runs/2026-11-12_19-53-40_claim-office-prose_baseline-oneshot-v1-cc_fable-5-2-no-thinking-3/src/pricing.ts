import { PERCENT, divideRoundingUp, multiplyExact, sumExact } from './money';
import type { Item } from './types';

interface Tariff {
  readonly insuranceValue: number;
  readonly basePremium: number;
}

const MAIN_ITEM_TARIFFS: ReadonlyMap<string, Tariff> = new Map([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
]);

// The price list names runes and moonstones only as examples of components,
// so every type that is not a main item is tariffed as a component.
const COMPONENT_TARIFF: Tariff = { insuranceValue: 250, basePremium: 25 };

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
// Each component of a building block carries an equal share of the block
// premium, so its own risk surcharges can still be applied to it.
const BLOCK_SHARE_BASE_PREMIUM = BLOCK_BASE_PREMIUM / BLOCK_SIZE;

const CURSED_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_DISCOUNT_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT = 15;
const PROCESSING_FEE = 5;

// Two item modifiers and two customer modifiers are applied one after the
// other; each contributes one factor of 100 to the denominator.
const ITEM_SCALE = PERCENT * PERCENT;
const PREMIUM_SCALE = ITEM_SCALE * PERCENT * PERCENT;

export interface QuoteContext {
  yearsWithMHPCO: number;
  /** Number of contracts the customer has concluded before this quote. */
  previousContracts: number;
}

function isMainItem(item: Item): boolean {
  return MAIN_ITEM_TARIFFS.has(item.type);
}

function countComponentsPerType(items: readonly Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items.filter((candidate) => !isMainItem(candidate))) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return counts;
}

/**
 * Base premium per item, in input order. Components of the same type form
 * building blocks of three in the order they are listed; components left over
 * pay the single component premium.
 */
function basePremiums(items: readonly Item[]): number[] {
  const totals = countComponentsPerType(items);
  const seen = new Map<string, number>();
  return items.map((item) => {
    const tariff = MAIN_ITEM_TARIFFS.get(item.type);
    if (tariff) {
      return tariff.basePremium;
    }
    const position = seen.get(item.type) ?? 0;
    seen.set(item.type, position + 1);
    const total = totals.get(item.type) ?? 0;
    const inBlocks = total - (total % BLOCK_SIZE);
    return position < inBlocks ? BLOCK_SHARE_BASE_PREMIUM : COMPONENT_TARIFF.basePremium;
  });
}

function cursedFactor(item: Item): number {
  return item.cursed === true ? PERCENT + CURSED_SURCHARGE_PERCENT : PERCENT;
}

function enchantmentFactor(item: Item): number {
  const highlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
  return highlyEnchanted ? PERCENT + HIGH_ENCHANTMENT_SURCHARGE_PERCENT : PERCENT;
}

function loyaltyFactor(context: QuoteContext): number {
  const longStanding = context.yearsWithMHPCO >= LOYALTY_YEARS;
  return longStanding ? PERCENT - LOYALTY_DISCOUNT_PERCENT : PERCENT;
}

function contractFactor(context: QuoteContext): number {
  return context.previousContracts === 0
    ? PERCENT + FIRST_INSURANCE_SURCHARGE_PERCENT
    : PERCENT - FOLLOW_UP_CONTRACT_DISCOUNT_PERCENT;
}

/**
 * Total premium in whole G. Modifiers are applied successively: the risk
 * surcharges to the base premium of the item concerned, the customer
 * modifiers to the sum over all items. The processing fee is added last and
 * is not subject to any modifier. The result is rounded up.
 */
export function quotePremium(items: readonly Item[], context: QuoteContext): number {
  const bases = basePremiums(items);
  const itemPremiums = items.map((item, index) =>
    multiplyExact(bases[index], cursedFactor(item), enchantmentFactor(item)),
  );
  const scaled = multiplyExact(
    sumExact(itemPremiums),
    loyaltyFactor(context),
    contractFactor(context),
  );
  return divideRoundingUp(scaled, PREMIUM_SCALE) + PROCESSING_FEE;
}

/** Sum of the insurance values of all items; building blocks do not reduce it. */
export function insuranceSum(items: readonly Item[]): number {
  return sumExact(
    items.map((item) => (MAIN_ITEM_TARIFFS.get(item.type) ?? COMPONENT_TARIFF).insuranceValue),
  );
}
