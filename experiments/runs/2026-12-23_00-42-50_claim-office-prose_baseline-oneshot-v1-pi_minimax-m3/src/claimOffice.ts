/**
 * MHPCO Claim Office
 *
 * Pure business logic for quoting magical-item policies and processing damage
 * claims. The CLI in `cli.ts` is a thin wrapper around `processScenario`.
 */

export type ItemType =
  | 'sword'
  | 'amulet'
  | 'staff'
  | 'potion'
  | 'rune'
  | 'moonstone'
  | string;

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: ItemType;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;

interface Price {
  value: number;
  premium: number;
}

const MAIN_ITEM_PRICES: Record<string, Price> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_PRICE: Price = { value: 250, premium: 25 };
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;
const CLAIM_DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT = 5;
const CLAIM_HIGH_ENCHANTMENT = 8;
const CAP_MULTIPLIER = 2;
const LOYALTY_YEARS = 2;

const CURSED_MULTIPLIER = 1.5;
const HIGH_ENCHANTMENT_MULTIPLIER = 1.3;
const LOYALTY_MULTIPLIER = 0.8;
const FIRST_INSURANCE_MULTIPLIER = 1.1;
const SUBSEQUENT_CONTRACT_MULTIPLIER = 0.85;
const HIGH_ENCHANTMENT_CLAIM_RATE = 0.5;

// Avoid treating tiny floating-point errors as a fraction to round.
const ROUNDING_EPSILON = 1e-9;

function isMainItem(type: ItemType): boolean {
  return Object.prototype.hasOwnProperty.call(MAIN_ITEM_PRICES, type);
}

function itemPrice(type: ItemType): Price {
  return isMainItem(type) ? MAIN_ITEM_PRICES[type] : COMPONENT_PRICE;
}

/** Round an amount up to the next whole G (favour the office). */
function roundPremium(value: number): number {
  return Math.ceil(value - ROUNDING_EPSILON);
}

/** Round a payout down to the next whole G (favour the office). */
function roundPayout(value: number): number {
  return Math.floor(value + ROUNDING_EPSILON);
}

function riskMultiplier(item: Item): number {
  let multiplier = 1;

  if (item.cursed) {
    multiplier *= CURSED_MULTIPLIER;
  }

  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT) {
    multiplier *= HIGH_ENCHANTMENT_MULTIPLIER;
  }

  return multiplier;
}

/**
 * A block of three alike components is charged the special 60 G base premium.
 * The block's base is shared equally by its three members, so individual risk
 * surcharges can still be applied to the appropriate share.
 */
function componentBlockPremium(items: Item[]): number {
  let total = 0;

  for (const block of items) {
    total += (COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE) * riskMultiplier(block);
  }

  return total;
}

function componentRemainderPremium(items: Item[]): number {
  return items.reduce(
    (total, item) => total + COMPONENT_PRICE.premium * riskMultiplier(item),
    0,
  );
}

function quoteItemsPremium(items: Item[]): number {
  let total = 0;

  const componentsByType = new Map<string, Item[]>();

  for (const item of items) {
    if (isMainItem(item.type)) {
      total += itemPrice(item.type).premium * riskMultiplier(item);
    } else {
      const group = componentsByType.get(item.type) ?? [];
      group.push(item);
      componentsByType.set(item.type, group);
    }
  }

  for (const group of componentsByType.values()) {
    const blockCount = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
    const blocks = group.slice(0, blockCount * COMPONENT_BLOCK_SIZE);
    const remainder = group.slice(blockCount * COMPONENT_BLOCK_SIZE);

    total += componentBlockPremium(blocks);
    total += componentRemainderPremium(remainder);
  }

  return total;
}

/**
 * Calculate the premium for a quote.
 *
 * `isFirstInsurance` is true for the first quote made by the customer in this
 * scenario. Every later quote receives the repeat-customer discount instead.
 */
export function calculatePremium(
  customer: Customer,
  items: Item[],
  isFirstInsurance: boolean,
): number {
  let premium = quoteItemsPremium(items);

  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium *= LOYALTY_MULTIPLIER;
  }

  premium *= isFirstInsurance
    ? FIRST_INSURANCE_MULTIPLIER
    : SUBSEQUENT_CONTRACT_MULTIPLIER;

  return roundPremium(premium) + PROCESSING_FEE;
}

function insuranceValue(items: Item[]): number {
  return items.reduce((total, item) => total + itemPrice(item.type).value, 0);
}

function isDragonMaterial(item: Item | undefined): boolean {
  return (item?.material ?? '').toLowerCase().includes('dragon');
}

function coveredAmount(policyItems: Item[], damage: Damage): number {
  const item = policyItems.find((candidate) => candidate.type === damage.itemType);

  // Dragon material is reimbursed in full, even if the item is also highly
  // enchanted.
  if (isDragonMaterial(item)) {
    return damage.amount;
  }

  if ((item?.enchantment ?? 0) >= CLAIM_HIGH_ENCHANTMENT) {
    return damage.amount * HIGH_ENCHANTMENT_CLAIM_RATE;
  }

  return damage.amount;
}

interface Policy {
  items: Item[];
  cap: number;
  remainingCap: number;
}

interface OfficeState {
  customer: Customer;
  policies: Map<number, Policy>;
  quoteCount: number;
}

function createPolicy(items: Item[]): Policy {
  const cap = insuranceValue(items) * CAP_MULTIPLIER;
  return { items, cap, remainingCap: cap };
}

function processQuoteStep(
  state: OfficeState,
  stepIndex: number,
  step: QuoteStep,
): QuoteResult {
  const isFirstInsurance = state.quoteCount === 0;
  const premium = calculatePremium(state.customer, step.items, isFirstInsurance);
  state.quoteCount += 1;
  state.policies.set(stepIndex, createPolicy(step.items));
  return { premium };
}

function processClaimStep(state: OfficeState, step: ClaimStep): ClaimResult {
  const policy = state.policies.get(step.policy);
  if (!policy) {
    throw new Error(`No policy exists at step index ${step.policy}`);
  }

  const covered = step.incident.damages.reduce(
    (total, damage) => total + coveredAmount(policy.items, damage),
    0,
  );

  const afterDeductible = Math.max(0, covered - CLAIM_DEDUCTIBLE);
  const payout = Math.min(roundPayout(afterDeductible), policy.remainingCap);

  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function processScenario(scenario: Scenario): { results: Result[] } {
  const state: OfficeState = {
    customer: scenario.customer,
    policies: new Map<number, Policy>(),
    quoteCount: 0,
  };
  const results: Result[] = [];

  scenario.steps.forEach((step, stepIndex) => {
    if (step.op === 'quote') {
      results.push(processQuoteStep(state, stepIndex, step));
    } else {
      results.push(processClaimStep(state, step));
    }
  });

  return { results };
}
