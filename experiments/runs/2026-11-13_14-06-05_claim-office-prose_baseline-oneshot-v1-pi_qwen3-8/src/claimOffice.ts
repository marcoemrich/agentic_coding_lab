// Domain logic for the MHPCO (Most Honorable Privileged Claims Office)
// policy management system: quoting premiums and processing claims.

// ---------------------------------------------------------------------------
// Types (mirroring the normative JSON schema)
// ---------------------------------------------------------------------------

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Item {
  type: string; // sword | amulet | staff | potion | rune | moonstone
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimStep {
  op: "claim";
  /** Zero-based index of the quote step that created the policy. */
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

export type StepResult = QuoteResult | ClaimResult;

export interface ScenarioResult {
  results: StepResult[];
}

// ---------------------------------------------------------------------------
// Price list and constants
// ---------------------------------------------------------------------------

export interface PriceEntry {
  /** Insurance value in G. */
  value: number;
  /** Base premium in G. */
  base: number;
}

export const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

export const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
export const COMPONENT_VALUE = 250;
export const COMPONENT_BASE = 25;
/** A building block of 3 alike components. */
export const COMPONENT_BUNDLE_SIZE = 3;
export const COMPONENT_BUNDLE_BASE = 60;

export const CURSED_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_LEVEL = 5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const LOYALTY_YEARS = 2;
export const LOYALTY_DISCOUNT = 0.2;
export const FIRST_INSURANCE_SURCHARGE = 0.1;
export const REPEAT_CONTRACT_DISCOUNT = 0.15;
export const PROCESSING_FEE = 5;

export const DEDUCTIBLE = 100;
/** Total payout cap per policy, as a multiple of the insurance sum. */
export const PAYOUT_CAP_MULTIPLIER = 2;
export const CLAIM_ENCHANTMENT_LEVEL = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
export const DRAGON_MATERIAL = "dragon";

// ---------------------------------------------------------------------------
// Rounding: whole G, in the MHPCO's favor.
// For premiums the customer pays, that means rounding up.
// For payouts the office pays, that means rounding down.
// A tiny epsilon guards against binary floating point drift (e.g. 52.80000001).
// ---------------------------------------------------------------------------

const EPSILON = 1e-9;

export function roundUpInOfficeFavor(x: number): number {
  return Math.ceil(x - EPSILON);
}

export function roundDownInOfficeFavor(x: number): number {
  return Math.floor(x + EPSILON);
}

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

function riskMultiplier(item: Item): number {
  let m = 1;
  if (item.cursed) m *= 1 + CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    m *= 1 + HIGH_ENCHANTMENT_SURCHARGE;
  }
  return m;
}

function bundleUnit(bundle: Item[]): PremiumUnit {
  return {
    base: COMPONENT_BUNDLE_BASE,
    cursed: bundle.some((c) => Boolean(c.cursed)),
    highEnchanted: bundle.some(
      (c) => (c.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL,
    ),
  };
}

function singleUnit(component: Item): PremiumUnit {
  return {
    base: COMPONENT_BASE,
    cursed: Boolean(component.cursed),
    highEnchanted: (component.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL,
  };
}

function componentUnits(queues: Map<string, Item[]>): PremiumUnit[] {
  const units: PremiumUnit[] = [];
  for (const queue of queues.values()) {
    while (queue.length >= COMPONENT_BUNDLE_SIZE) {
      units.push(bundleUnit(queue.splice(0, COMPONENT_BUNDLE_SIZE)));
    }
    for (const leftover of queue) {
      units.push(singleUnit(leftover));
    }
  }
  return units;
}

/**
 * Base premium units for a quote's item list. Components are grouped into
 * bundles of 3 alike components (same type) which get the special bundle
 * base premium; leftovers are priced individually.
 */
interface PremiumUnit {
  base: number;
  cursed: boolean;
  highEnchanted: boolean;
}

function premiumUnits(items: Item[]): PremiumUnit[] {
  const units: PremiumUnit[] = [];
  const componentQueues = new Map<string, Item[]>();

  for (const item of items) {
    if (isComponent(item.type)) {
      const queue = componentQueues.get(item.type) ?? [];
      queue.push(item);
      componentQueues.set(item.type, queue);
    } else {
      units.push({
        base: PRICE_LIST[item.type].base,
        cursed: Boolean(item.cursed),
        highEnchanted: (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL,
      });
    }
  }

  return units.concat(componentUnits(componentQueues));
}

/**
 * Computes the premium for a quote.
 *
 * @param contractNumber 1 for the customer's first contract, 2 for the
 *   second, and so on. The first insurance carries a 10 % surcharge; every
 *   contract after the first receives a 15 % discount.
 */
export function quotePremium(
  customer: Customer,
  items: Item[],
  contractNumber: number,
): number {
  let total = 0;
  for (const unit of premiumUnits(items)) {
    let unitPremium = unit.base;
    if (unit.cursed) unitPremium *= 1 + CURSED_SURCHARGE;
    if (unit.highEnchanted) unitPremium *= 1 + HIGH_ENCHANTMENT_SURCHARGE;
    total += unitPremium;
  }

  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    total *= 1 - LOYALTY_DISCOUNT;
  }
  if (contractNumber <= 1) {
    total *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    total *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }

  return roundUpInOfficeFavor(total) + PROCESSING_FEE;
}

/** Insurance sum of a list of items (components count 250 G each). */
export function insuranceSum(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += isComponent(item.type)
      ? COMPONENT_VALUE
      : PRICE_LIST[item.type].value;
  }
  return sum;
}

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

export interface Policy {
  items: Item[];
  insuranceSum: number;
  /** Total payout cap: twice the insurance sum; decreases with each claim. */
  remainingCap: number;
}

export function createPolicy(items: Item[]): Policy {
  const sum = insuranceSum(items);
  return { items, insuranceSum: sum, remainingCap: PAYOUT_CAP_MULTIPLIER * sum };
}

/**
 * Reimbursement rate for a damage to an item of the given type, looked up
 * against the insured items of the policy:
 * - items of dragon material are fully reimbursed,
 * - items with enchantment level >= 8 are reimbursed at 50 %,
 * - anything else is fully reimbursed.
 */
export function reimbursementRate(policy: Policy, itemType: string): number {
  const insured = policy.items.filter((item) => item.type === itemType);
  if (
    insured.some(
      (item) => (item.material ?? "").toLowerCase() === DRAGON_MATERIAL,
    )
  ) {
    return 1;
  }
  if (
    insured.some((item) => (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT_LEVEL)
  ) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return 1;
}

/**
 * Processes one claim (one damage event) against a policy, mutating the
 * policy's remaining cap.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  let reimbursed = 0;
  for (const damage of incident.damages) {
    const rate = reimbursementRate(policy, damage.itemType);
    reimbursed += roundDownInOfficeFavor(damage.amount * rate);
  }

  let payout = Math.max(0, reimbursed - DEDUCTIBLE);
  payout = Math.min(payout, policy.remainingCap);
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

// ---------------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------------

export function processScenario(scenario: Scenario): ScenarioResult {
  const results: StepResult[] = [];
  const policies = new Map<number, Policy>();
  let contractNumber = 0;

  for (let index = 0; index < scenario.steps.length; index++) {
    const step = scenario.steps[index];
    if (step.op === "quote") {
      contractNumber += 1;
      const premium = quotePremium(
        scenario.customer,
        step.items,
        contractNumber,
      );
      policies.set(index, createPolicy(step.items));
      results.push({ premium });
    } else if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(
          `Claim references unknown policy step index ${step.policy}`,
        );
      }
      results.push(processClaim(policy, step.incident));
    } else {
      throw new Error(`Unknown op: ${(step as { op: string }).op}`);
    }
  }

  return { results };
}
