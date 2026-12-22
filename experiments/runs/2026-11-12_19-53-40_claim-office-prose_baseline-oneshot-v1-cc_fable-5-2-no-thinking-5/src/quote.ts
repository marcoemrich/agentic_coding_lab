import { Amount } from './amount';
import { COMPONENT_PRICE, isComponent, normalizeType, priceOf, type Item } from './items';

/** What the MHPCO needs to know about the customer to quote a premium. */
export interface QuoteContext {
  readonly yearsWithMHPCO: number;
  /** Number of contracts the customer already holds with the MHPCO. */
  readonly previousContracts: number;
}

const UNCHANGED_PERCENT = 100;
const CURSED_PERCENT = 150;
const HIGHLY_ENCHANTED_PERCENT = 130;
const HIGHLY_ENCHANTED_LEVEL = 5;
const LOYALTY_PERCENT = 80;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_PERCENT = 110;
const FOLLOW_UP_CONTRACT_PERCENT = 85;
const PROCESSING_FEE = 5;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const SINGLE_COMPONENT_PREMIUM = Amount.of(COMPONENT_PRICE.basePremium);
/** Base premium of one component inside a building block. */
const BLOCK_COMPONENT_PREMIUM = Amount.of(BLOCK_PREMIUM).dividedBy(BLOCK_SIZE);

function sum(amounts: readonly Amount[]): Amount {
  return amounts.reduce((total, amount) => total.plus(amount), Amount.ZERO);
}

/**
 * Applies the risk surcharges of a single item to its base premium. The
 * surcharges compound: a cursed, highly enchanted item pays 150 % of 130 %.
 */
function withRiskSurcharges(basePremium: Amount, item: Item): Amount {
  return basePremium
    .percent(item.cursed ? CURSED_PERCENT : UNCHANGED_PERCENT)
    .percent(item.enchantment >= HIGHLY_ENCHANTED_LEVEL ? HIGHLY_ENCHANTED_PERCENT : UNCHANGED_PERCENT);
}

function mainItemPremium(item: Item): Amount {
  return withRiskSurcharges(Amount.of(priceOf(item).basePremium), item);
}

/**
 * Premium for all components of one type. Every full group of three forms a
 * building block at the special block premium, shared evenly by its members.
 * When not all components fit into blocks, the riskiest ones stay single, so
 * the block discount is granted in the MHPCO's favor and independent of the
 * order in which the items were listed.
 */
function alikeComponentsPremium(components: readonly Item[]): Amount {
  const leastRiskyFirst = [...components].sort((a, b) =>
    withRiskSurcharges(SINGLE_COMPONENT_PREMIUM, a).compareTo(withRiskSurcharges(SINGLE_COMPONENT_PREMIUM, b)),
  );
  const inBlocks = components.length - (components.length % BLOCK_SIZE);
  return sum(
    leastRiskyFirst.map((component, index) =>
      withRiskSurcharges(index < inBlocks ? BLOCK_COMPONENT_PREMIUM : SINGLE_COMPONENT_PREMIUM, component),
    ),
  );
}

function componentsPremium(components: readonly Item[]): Amount {
  const byType = new Map<string, Item[]>();
  for (const component of components) {
    const type = normalizeType(component.type);
    byType.set(type, [...(byType.get(type) ?? []), component]);
  }
  return sum([...byType.values()].map(alikeComponentsPremium));
}

function withCustomerModifiers(premium: Amount, context: QuoteContext): Amount {
  const isLongStanding = context.yearsWithMHPCO >= LOYALTY_YEARS;
  const isFirstInsurance = context.previousContracts === 0;
  return premium
    .percent(isLongStanding ? LOYALTY_PERCENT : UNCHANGED_PERCENT)
    .percent(isFirstInsurance ? FIRST_INSURANCE_PERCENT : FOLLOW_UP_CONTRACT_PERCENT);
}

/**
 * Quotes the total premium in whole G for insuring the given items. The
 * premium is rounded up (in the MHPCO's favor) once, after all surcharges
 * and discounts; the processing fee is added on top.
 */
export function quotePremium(items: readonly Item[], context: QuoteContext): number {
  const mainItems = items.filter((item) => !isComponent(item));
  const components = items.filter(isComponent);
  const itemsPremium = sum(mainItems.map(mainItemPremium)).plus(componentsPremium(components));
  return withCustomerModifiers(itemsPremium, context).roundUp() + PROCESSING_FEE;
}
