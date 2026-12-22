import type { Customer, Item } from './types.js';

interface PriceEntry {
  value: number;
  premium: number;
}

const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
  rune: { value: 250, premium: 25 },
  moonstone: { value: 250, premium: 25 },
};

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);
const COMPONENT_FALLBACK_VALUE = 250;

const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
const COMPONENT_UNIT_PREMIUM = 25;

// All premium math is done in exact integer arithmetic, in milli-G (1/1000 G),
// so that "rounded to whole G in MHPCO's favor" (ceiling) is never distorted
// by binary floating-point error (e.g. 100 * 1.1 = 110.00000000000001).

// Per-item surcharge rate in tenths: 10 = none, 13 = +30%, 15 = +50%, 18 = +80%.
const CURSED_SURCHARGE_TENTHS = 5;
const HIGH_ENCHANTMENT_SURCHARGE_TENTHS = 3;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_YEARS = 2;
const PROCESSING_FEE = 5;

// Unit conversions for the exact integer arithmetic.
const TENTHS_TO_MILLI = 100; // rate tenths -> milli-G per G of base premium
const PERCENT = 100;
const LOYALTY_NUMERATOR = 80; // keep 80% after 20% loyalty discount
const FIRST_INSURANCE_NUMERATOR = 110; // pay 110% with 10% initial surcharge
const REPEAT_CONTRACT_NUMERATOR = 85; // keep 85% after 15% repeat discount
const MILLI_PER_G = 1000;

export function isComponent(item: Item): boolean {
  return COMPONENT_TYPES.has(item.type);
}

export function itemValue(item: Item): number {
  if (isComponent(item)) {
    return PRICE_LIST[item.type]?.value ?? COMPONENT_FALLBACK_VALUE;
  }
  const entry = PRICE_LIST[item.type];
  if (!entry) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return entry.value;
}

// Returns the per-item rate (1 + surcharges) in tenths.
function itemRateTenths(item: Item): number {
  let tenths = 10;
  if (item.cursed === true) {
    tenths += CURSED_SURCHARGE_TENTHS;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    tenths += HIGH_ENCHANTMENT_SURCHARGE_TENTHS;
  }
  return tenths;
}

function componentsBasePremium(items: Item[]): number {
  const byType = new Map<string, Item[]>();
  for (const item of items) {
    const list = byType.get(item.type) ?? [];
    list.push(item);
    byType.set(item.type, list);
  }

  let totalMilli = 0;
  for (const list of byType.values()) {
    // Group surcharge-heavy components into blocks first, so the block
    // discount applies where it saves the most (customer-favorable).
    list.sort((a, b) => itemRateTenths(b) - itemRateTenths(a));
    const blocks = Math.floor(list.length / COMPONENT_BLOCK_SIZE);

    for (let i = 0; i < blocks; i++) {
      const blockItems = list.slice(
        i * COMPONENT_BLOCK_SIZE,
        (i + 1) * COMPONENT_BLOCK_SIZE,
      );
      const maxTenths = Math.max(...blockItems.map(itemRateTenths));
      totalMilli += COMPONENT_BLOCK_PREMIUM * maxTenths * TENTHS_TO_MILLI;
    }
    for (let i = blocks * COMPONENT_BLOCK_SIZE; i < list.length; i++) {
      totalMilli += COMPONENT_UNIT_PREMIUM * itemRateTenths(list[i]) * TENTHS_TO_MILLI;
    }
  }
  return totalMilli;
}

function mainsBasePremium(items: Item[]): number {
  let totalMilli = 0;
  for (const item of items) {
    const entry = PRICE_LIST[item.type];
    if (!entry) {
      throw new Error(`Unknown item type: ${item.type}`);
    }
    totalMilli += entry.premium * itemRateTenths(item) * TENTHS_TO_MILLI;
  }
  return totalMilli;
}

// Customer-level multiplier as an exact fraction (hundredths).
function customerMultiplier(
  customer: Customer,
  existingPolicies: number,
): { num: number; den: number } {
  let num = 1;
  let den = 1;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    num *= LOYALTY_NUMERATOR;
    den *= PERCENT;
  }
  if (existingPolicies === 0) {
    num *= FIRST_INSURANCE_NUMERATOR;
    den *= PERCENT;
  } else {
    num *= REPEAT_CONTRACT_NUMERATOR;
    den *= PERCENT;
  }
  return { num, den };
}

function ceilDiv(a: number, b: number): number {
  return Math.floor((a + b - 1) / b);
}

export function quotePremium(
  customer: Customer,
  items: Item[],
  existingPolicies: number,
): number {
  const components = items.filter(isComponent);
  const mains = items.filter((item) => !isComponent(item));

  const baseTotalMilli = mainsBasePremium(mains) + componentsBasePremium(components);
  const { num, den } = customerMultiplier(customer, existingPolicies);

  // premium = ceil(baseTotalMilli * num / (den * MILLI_PER_G)) G, plus the fee.
  return ceilDiv(baseTotalMilli * num, den * MILLI_PER_G) + PROCESSING_FEE;
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemValue(item), 0);
}
