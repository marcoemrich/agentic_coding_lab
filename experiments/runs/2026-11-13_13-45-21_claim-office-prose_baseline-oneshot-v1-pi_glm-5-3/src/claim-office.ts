/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks
 * and Cursed Items.
 *
 * Core domain logic for quoting premiums and processing damage claims.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export type Step =
  | { op: "quote"; items: Item[] }
  | { op: "claim"; policy: number; incident: Incident };

export type StepResult =
  | { premium: number }
  | ClaimResult;

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

// ---------------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------------

interface PriceEntry {
  /** Insurance value in G. */
  value: number;
  /** Base premium in G. */
  base: number;
}

const MAIN_ITEMS: Record<string, PriceEntry> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

/** Anything not on the main price list is a component (rune, moonstone, ...). */
const COMPONENT: PriceEntry = { value: 250, base: 25 };

/** A building block of 3 alike components carries a special base premium. */
const BUNDLE_SIZE = 3;
const BUNDLE_BASE = 60;
/** Effective per-component share of a bundled building block: 60 / 3. */
const BUNDLE_SHARE = 20;

// ---------------------------------------------------------------------------
// Modifiers (all in percent)
// ---------------------------------------------------------------------------

const CURSED_SURCHARGE = 0.5; // cursed items: +50 %
const ENCHANTED_SURCHARGE = 0.3; // enchantment level >= 5: +30 %
const LOYALTY_DISCOUNT = 0.2; // >= 2 years with MHPCO: -20 %
const FIRST_INSURANCE_SURCHARGE = 0.1; // first insurance: +10 %
const CONTRACT_DISCOUNT = 0.15; // every contract after the first: -15 %

const ENCHANTED_LEVEL = 5; // "highly enchanted" threshold for quoting
const HIGH_ENCHANTMENT_LEVEL = 8; // threshold for claim reimbursement

const PROCESSING_FEE = 5; // added to every premium
const DEDUCTIBLE = 100; // per damage event
const LOYALTY_YEARS = 2; // years of business for the loyalty discount
const CAP_FACTOR = 2; // payout cap = twice the insurance sum
const HIGH_ENCHANTMENT_RATE = 0.5; // reimbursement rate for enchantment >= 8

const isMainItem = (type: string): boolean => Object.prototype.hasOwnProperty.call(MAIN_ITEMS, type);

const isCursed = (item: Item): boolean => item.cursed === true;

const isHighlyEnchanted = (item: Item): boolean =>
  (item.enchantment ?? 0) >= ENCHANTED_LEVEL;

const isDragonMaterial = (item: Item): boolean =>
  typeof item.material === "string" && item.material.toLowerCase().includes("dragon");

// Rounding is always in the MHPCO's favor: amounts the customer pays are
// rounded up, amounts the office pays out are rounded down.
const ceilToG = (amount: number): number => Math.ceil(amount);
const floorToG = (amount: number): number => Math.floor(amount);

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

/** Per-item premium contribution: base premium plus item-level risk surcharges. */
function mainItemPremium(item: Item): number {
  const base = MAIN_ITEMS[item.type].base;
  let premium = base;
  if (isCursed(item)) premium += ceilToG(base * CURSED_SURCHARGE);
  if (isHighlyEnchanted(item)) premium += ceilToG(base * ENCHANTED_SURCHARGE);
  return premium;
}

/**
 * Components are grouped by type; every full building block of 3 alike
 * components is charged the special base premium of 60 G, leftovers 25 G
 * each. Item-level risk surcharges apply per component on its effective
 * share of the premium.
 */
function componentGroupPremium(group: Item[]): number {
  const bundles = Math.floor(group.length / BUNDLE_SIZE);
  const leftovers = group.length % BUNDLE_SIZE;
  let premium = bundles * BUNDLE_BASE + leftovers * COMPONENT.base;

  group.forEach((item, index) => {
    // The first 3 * `bundles` components are part of a building block and
    // each carry an effective share of 60 / 3 = 20 G.
    const share = index < bundles * BUNDLE_SIZE ? BUNDLE_SHARE : COMPONENT.base;
    if (isCursed(item)) premium += ceilToG(share * CURSED_SURCHARGE);
    if (isHighlyEnchanted(item)) premium += ceilToG(share * ENCHANTED_SURCHARGE);
  });

  return premium;
}

/** Sum of base premiums and item-level risk surcharges for a list of items. */
function itemsPremium(items: Item[]): number {
  const main = items.filter((i) => isMainItem(i.type));
  const components = items.filter((i) => !isMainItem(i.type));

  let subtotal = main.reduce((sum, item) => sum + mainItemPremium(item), 0);

  // Group alike components (same type) for building-block pricing.
  const groups = new Map<string, Item[]>();
  for (const c of components) {
    const list = groups.get(c.type) ?? [];
    list.push(c);
    groups.set(c.type, list);
  }
  for (const group of groups.values()) {
    subtotal += componentGroupPremium(group);
  }

  return subtotal;
}

/** Total insurance sum of a list of items, in G. */
export function insuranceSum(items: Item[]): number {
  return items.reduce(
    (sum, item) => sum + (isMainItem(item.type) ? MAIN_ITEMS[item.type].value : COMPONENT.value),
    0,
  );
}

/**
 * Quote the premium for a list of items.
 *
 * @param items        items to insure
 * @param customer     the (single) customer of the scenario
 * @param quoteIndex   zero-based number of contracts the customer has
 *                     concluded in this scenario before this one
 */
export function quotePremium(items: Item[], customer: Customer, quoteIndex: number): number {
  let premium = itemsPremium(items);

  // Long-standing customers (>= 2 years) receive a 20 % loyalty discount.
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium -= floorToG(premium * LOYALTY_DISCOUNT);
  }

  // A first insurance carries a 10 % initial assessment surcharge. A customer
  // with no years of business with MHPCO concluding their first contract is
  // a first insurance.
  if (customer.yearsWithMHPCO === 0 && quoteIndex === 0) {
    premium += ceilToG(premium * FIRST_INSURANCE_SURCHARGE);
  }

  // Every contract after the first receives a 15 % discount.
  if (quoteIndex > 0) {
    premium -= floorToG(premium * CONTRACT_DISCOUNT);
  }

  // A 5 G processing fee is added to every premium.
  premium += PROCESSING_FEE;

  return premium;
}

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

/** A policy created by a quote step. */
export interface Policy {
  items: Item[];
  /** Total insurance sum of the policy, in G. */
  insuranceSum: number;
  /** Payout cap = twice the insurance sum, remaining after paid claims. */
  remainingCap: number;
}

export function createPolicy(items: Item[]): Policy {
  const sum = insuranceSum(items);
  return { items, insuranceSum: sum, remainingCap: CAP_FACTOR * sum };
}

/**
 * Reimbursement rate for damage to an insured item:
 * - items made of dragon material are fully reimbursed;
 * - items with enchantment level >= 8 are reimbursed at 50 %;
 * - all other insured items are fully reimbursed.
 */
function reimbursementRate(item: Item | undefined): number {
  if (!item) return 0; // damage to an item that is not on the policy
  if (isDragonMaterial(item)) return 1;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) return HIGH_ENCHANTMENT_RATE;
  return 1;
}

function findInsuredItem(policy: Policy, itemType: string): Item | undefined {
  return policy.items.find((item) => item.type === itemType);
}

/**
 * Process a claim (one damage event) against a policy. Mutates the policy's
 * remaining cap.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  let reimbursed = 0;
  for (const damage of incident.damages) {
    const item = findInsuredItem(policy, damage.itemType);
    const rate = reimbursementRate(item);
    // Amounts are rounded in the MHPCO's favor: payouts round down.
    reimbursed += floorToG(damage.amount * rate);
  }

  // A deductible of 100 G applies per damage event; a payout is never negative.
  let payout = Math.max(0, reimbursed - DEDUCTIBLE);

  // The total payout per policy is capped at twice the insurance sum.
  payout = Math.min(payout, policy.remainingCap);
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

// ---------------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------------

/**
 * Process a whole scenario: a single customer and a sequence of steps.
 * Later steps may refer to a policy created by an earlier quote step via its
 * zero-based step index.
 */
export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();
  let quoteCount = 0;
  const results: StepResult[] = [];

  scenario.steps.forEach((step, index) => {
    if (step.op === "quote") {
      results.push({ premium: quotePremium(step.items, scenario.customer, quoteCount) });
      policies.set(index, createPolicy(step.items));
      quoteCount += 1;
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`claim refers to unknown policy index ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  });

  return { results };
}
