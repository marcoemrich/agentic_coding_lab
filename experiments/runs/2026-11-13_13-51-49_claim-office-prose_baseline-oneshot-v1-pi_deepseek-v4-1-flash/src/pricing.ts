export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

interface ItemPrice {
  insurance: number;
  base: number;
}

const MAIN_ITEM_PRICES: Record<string, ItemPrice> = {
  sword: { insurance: 1000, base: 100 },
  amulet: { insurance: 600, base: 60 },
  staff: { insurance: 800, base: 80 },
  potion: { insurance: 400, base: 40 },
};

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
const COMPONENT_INSURANCE = 250;
const COMPONENT_BASE = 25;

// A building block is exactly three alike components, never a multiple.
const BLOCK_SIZE = 3;
const BLOCK_BASE = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;

const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const FOLLOW_UP_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const ROUNDING_FACTOR = 1_000_000;

function isMainItem(type: string): boolean {
  return Object.prototype.hasOwnProperty.call(MAIN_ITEM_PRICES, type);
}

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

function assertKnownType(type: string): void {
  if (!isMainItem(type) && !isComponent(type)) {
    throw new Error(`Unknown item type: ${type}`);
  }
}

function countByType(items: Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return counts;
}

function componentBasePremium(
  type: string,
  counts: Map<string, number>,
): number {
  return counts.get(type) === BLOCK_SIZE ? BLOCK_BASE / BLOCK_SIZE : COMPONENT_BASE;
}

function itemBasePremium(item: Item, counts: Map<string, number>): number {
  assertKnownType(item.type);
  if (isMainItem(item.type)) {
    return MAIN_ITEM_PRICES[item.type].base;
  }
  return componentBasePremium(item.type, counts);
}

function itemSurcharge(base: number, item: Item): number {
  let surcharge = 0;
  if (item.cursed) {
    surcharge += base * CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    surcharge += base * HIGH_ENCHANTMENT_SURCHARGE;
  }
  return surcharge;
}

function policyFactor(customer: Customer, contractIndex: number): number {
  let factor = 1 + FIRST_INSURANCE_SURCHARGE;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    factor -= LOYALTY_DISCOUNT;
  }
  if (contractIndex > 0) {
    factor -= FOLLOW_UP_DISCOUNT;
  }
  return factor;
}

/** Round up to whole G, in the MHPCO's favor. */
export function roundUpInFavor(amount: number): number {
  return Math.ceil(Math.round(amount * ROUNDING_FACTOR) / ROUNDING_FACTOR);
}

/** Round down to whole G, in the MHPCO's favor. */
export function roundDownInFavor(amount: number): number {
  return Math.floor(Math.round(amount * ROUNDING_FACTOR) / ROUNDING_FACTOR);
}

export function itemInsuranceValue(type: string): number {
  assertKnownType(type);
  if (isMainItem(type)) {
    return MAIN_ITEM_PRICES[type].insurance;
  }
  return COMPONENT_INSURANCE;
}

export function policyInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemInsuranceValue(item.type), 0);
}

/**
 * Compute the total premium for a list of items.
 *
 * Item-specific surcharges (curse, high enchantment) apply to the base
 * premium of the affected item. Policy-wide modifiers (loyalty, initial
 * assessment, follow-up discount) apply to the sum of item base premiums.
 * The processing fee is added last. Only the final amount is rounded.
 */
export function computePremium(
  items: Item[],
  customer: Customer,
  contractIndex: number,
): number {
  const counts = countByType(items);
  let baseTotal = 0;
  let surcharges = 0;
  for (const item of items) {
    const base = itemBasePremium(item, counts);
    baseTotal += base;
    surcharges += itemSurcharge(base, item);
  }
  const total =
    baseTotal * policyFactor(customer, contractIndex) +
    surcharges +
    PROCESSING_FEE;
  return roundUpInFavor(total);
}
