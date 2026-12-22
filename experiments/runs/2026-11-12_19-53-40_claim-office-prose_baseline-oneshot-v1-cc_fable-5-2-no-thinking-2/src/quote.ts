import type { Item } from './model';
import { BLOCK_BASE_PREMIUM, BLOCK_SIZE, COMPONENT_TARIFF, isComponent, tariffFor } from './priceList';

// Surcharges and discounts compound: each one applies to the premium as it
// stands, so the order in which they are applied does not matter. Factors are
// whole percentages and the premium is kept as an exact integer scaled by
// SCALE until the single final rounding.
const NEUTRAL_FACTOR = 100;
const CURSED_FACTOR = 150;
const HIGHLY_ENCHANTED_FACTOR = 130;
const LOYALTY_FACTOR = 80;
const FIRST_INSURANCE_FACTOR = 110;
const FOLLOW_UP_CONTRACT_FACTOR = 85;
const FACTORS_APPLIED = 4n;
const SCALE = BigInt(NEUTRAL_FACTOR) ** FACTORS_APPLIED;

const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_YEARS = 2;
const PROCESSING_FEE = 5;
const BLOCK_MEMBER_BASE_PREMIUM = BLOCK_BASE_PREMIUM / BLOCK_SIZE;

export interface QuoteContext {
  yearsWithMHPCO: number;
  /** Number of contracts the customer has concluded before this quote. */
  earlierContracts: number;
}

interface PricedItem {
  basePremium: number;
  riskFactor: number;
}

function riskFactor(item: Item): number {
  const cursed = item.cursed === true ? CURSED_FACTOR : NEUTRAL_FACTOR;
  const enchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGHLY_ENCHANTED_FACTOR : NEUTRAL_FACTOR;
  return cursed * enchanted;
}

// Components of the same type form building blocks of BLOCK_SIZE. Which of
// them end up in a block is decided in the MHPCO's favor: the riskiest
// leftovers pay the regular component premium.
function priceAlikeComponents(components: readonly Item[]): PricedItem[] {
  const leftovers = components.length % BLOCK_SIZE;
  return components
    .map(riskFactor)
    .sort((a, b) => b - a)
    .map((risk, index) => ({
      basePremium: index < leftovers ? COMPONENT_TARIFF.basePremium : BLOCK_MEMBER_BASE_PREMIUM,
      riskFactor: risk,
    }));
}

function priceComponents(components: readonly Item[]): PricedItem[] {
  const byType = new Map<string, Item[]>();
  for (const component of components) {
    byType.set(component.type, [...(byType.get(component.type) ?? []), component]);
  }
  return [...byType.values()].flatMap(priceAlikeComponents);
}

function priceItems(items: readonly Item[]): PricedItem[] {
  const mainItems = items
    .filter((item) => !isComponent(item.type))
    .map((item) => ({ basePremium: tariffFor(item.type).basePremium, riskFactor: riskFactor(item) }));
  return [...mainItems, ...priceComponents(items.filter((item) => isComponent(item.type)))];
}

function customerFactor(context: QuoteContext): number {
  const loyalty = context.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_FACTOR : NEUTRAL_FACTOR;
  const contract = context.earlierContracts === 0 ? FIRST_INSURANCE_FACTOR : FOLLOW_UP_CONTRACT_FACTOR;
  return loyalty * contract;
}

function roundUp(scaledAmount: bigint): number {
  const wholeG = scaledAmount / SCALE;
  return Number(wholeG) + (wholeG * SCALE < scaledAmount ? 1 : 0);
}

export function quotePremium(items: readonly Item[], context: QuoteContext): number {
  const riskPremium = priceItems(items).reduce((sum, priced) => sum + priced.basePremium * priced.riskFactor, 0);
  return roundUp(BigInt(riskPremium) * BigInt(customerFactor(context))) + PROCESSING_FEE;
}
