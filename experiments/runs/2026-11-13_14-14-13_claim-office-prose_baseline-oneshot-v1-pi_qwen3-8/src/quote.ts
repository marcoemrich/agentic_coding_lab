import {
  COMPONENT_BASE_PREMIUM,
  COMPONENT_TRIO_BASE_PREMIUM,
  COMPONENT_TYPES,
  CURSED_SURCHARGE,
  Customer,
  FIRST_INSURANCE_SURCHARGE,
  HIGH_ENCHANTMENT_LEVEL,
  HIGH_ENCHANTMENT_SURCHARGE,
  Item,
  LOYALTY_DISCOUNT,
  LOYAL_YEARS,
  PRICE_LIST,
  PROCESSING_FEE,
  SUBSEQUENT_CONTRACT_DISCOUNT,
} from './domain.js';

/**
 * Round whole G in the MHPCO's favor: for premiums (money the office
 * receives) that means rounding up.
 */
export function roundUp(x: number): number {
  return Math.ceil(x - 1e-9);
}

export function isComponent(item: Item): boolean {
  return COMPONENT_TYPES.has(item.type);
}

export function isCursed(item: Item): boolean {
  return item.cursed === true;
}

export function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}

/**
 * Risk factor for a single item: cursed items +50%, highly enchanted
 * items (enchantment >= 5) +30%. The factors stack multiplicatively.
 */
export function itemRiskFactor(item: Item): number {
  let factor = 1;
  if (isCursed(item)) factor *= 1 + CURSED_SURCHARGE;
  if (isHighlyEnchanted(item)) factor *= 1 + HIGH_ENCHANTMENT_SURCHARGE;
  return factor;
}

/**
 * Base premium of one plain component (25 G).
 */
export function componentBasePremium(item: Item): number {
  void item;
  return COMPONENT_BASE_PREMIUM;
}

/**
 * Sum of base premiums for a list of items.
 *
 * Components (runes, moonstones) are grouped: each building block of
 * three alike components is offered at the special base premium of
 * 60 G; remaining components are priced at 25 G each. Components that
 * carry risk modifiers (cursed or highly enchanted) are priced
 * individually so the surcharges apply to their own base premium.
 */
export function basePremiumFor(items: Item[]): number {
  let total = 0;

  // Components eligible for the building block offer: plain alike ones.
  const plainComponentsByType = new Map<string, Item[]>();

  for (const item of items) {
    if (isComponent(item)) {
      if (isCursed(item) || isHighlyEnchanted(item)) {
        // Priced individually with surcharges.
        total += componentBasePremium(item) * itemRiskFactor(item);
      } else {
        const list = plainComponentsByType.get(item.type) ?? [];
        list.push(item);
        plainComponentsByType.set(item.type, list);
      }
    } else {
      const entry = PRICE_LIST[item.type];
      if (!entry) {
        throw new Error(`Unknown item type: ${item.type}`);
      }
      total += entry.basePremium * itemRiskFactor(item);
    }
  }

  for (const [type, components] of plainComponentsByType) {
    void type;
    const trios = Math.floor(components.length / 3);
    const rest = components.length % 3;
    total += trios * COMPONENT_TRIO_BASE_PREMIUM + rest * COMPONENT_BASE_PREMIUM;
  }

  return total;
}

/**
 * Customer-level modifiers.
 *
 * @param contractNumber 1 for the customer's first insurance, 2 for the
 *                       second, and so on.
 */
export function customerFactor(customer: Customer, contractNumber: number): number {
  let factor = 1;
  if (customer.yearsWithMHPCO >= LOYAL_YEARS) {
    factor *= 1 - LOYALTY_DISCOUNT;
  }
  if (contractNumber === 1) {
    factor *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    factor *= 1 - SUBSEQUENT_CONTRACT_DISCOUNT;
  }
  return factor;
}

/**
 * Compute the premium for a list of items.
 *
 * @param contractNumber 1-based number of this contract for the customer.
 */
export function quotePremium(customer: Customer, items: Item[], contractNumber: number): number {
  const base = basePremiumFor(items);
  const adjusted = base * customerFactor(customer, contractNumber);
  // All amounts are rounded to whole G in the MHPCO's favor; the 5 G
  // processing fee is added to every premium.
  return roundUp(adjusted) + PROCESSING_FEE;
}
